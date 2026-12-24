const crypto = require('crypto');

const SIGNATURE_TOLERANCE_SECONDS = 300;

function json(statusCode, body) {
  return { statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

/* Thrown when Supabase can't be reached or answers with a server error. Handlers turn it
   into a 503 so the browser can tell "backend down" apart from "not signed in" / "not paid". */
class BackendUnavailableError extends Error {
  constructor(message) { super(message); this.code = 'BACKEND_UNAVAILABLE'; }
}

function unavailable() {
  return json(503, { error: 'The course service is temporarily unavailable.', code: 'backend_unavailable' });
}

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} environment variable.`);
  return value;
}

async function authenticatedUser(event) {
  const authorization = event.headers.authorization || event.headers.Authorization;
  if (!authorization?.startsWith('Bearer ')) return null;
  let response;
  try {
    response = await fetch(`${required('SUPABASE_URL')}/auth/v1/user`, {
      headers: { apikey: required('SUPABASE_ANON_KEY'), Authorization: authorization }
    });
  } catch (error) {
    throw new BackendUnavailableError(`Supabase auth unreachable: ${error.message}`);
  }
  if (response.ok) return response.json();
  // A rejected token is a normal "not signed in"; anything else is Supabase being unwell.
  if ([400, 401, 403].includes(response.status)) return null;
  throw new BackendUnavailableError(`Supabase auth returned ${response.status}`);
}

async function supabase(path, options = {}) {
  try {
    return await fetch(`${required('SUPABASE_URL')}${path}`, {
      ...options,
      headers: { apikey: required('SUPABASE_SERVICE_ROLE_KEY'), Authorization: `Bearer ${required('SUPABASE_SERVICE_ROLE_KEY')}`, ...(options.headers || {}) }
    });
  } catch (error) {
    if (error.message?.startsWith('Missing ')) throw error;   // config problem, not an outage
    throw new BackendUnavailableError(`Supabase unreachable: ${error.message}`);
  }
}

/* What each purchase unlocks, stored as user_entitlements.product_key. Book 1 is the Beginner
   Track (Modules 1–6); the full course is every book, including modules released later.
   Books: 1 = M1–M6 · 2 = M7–M11 (Intermediate) · 3 = M12–M16 (Advanced). */
const PRODUCTS = {
  book1: { priceEnv: 'STRIPE_BOOK1_PRICE_ID', books: [1] },
  'full-course': { priceEnv: 'STRIPE_FULL_COURSE_PRICE_ID', books: [1, 2, 3] }
};
const DEFAULT_PRODUCT = 'book1';

/* The products this account owns and hasn't had refunded. */
async function ownedProducts(userId) {
  const response = await supabase(`/rest/v1/user_entitlements?user_id=eq.${encodeURIComponent(userId)}&status=eq.active&select=product_key`, {
    headers: { Accept: 'application/json' }
  });
  // A failed lookup must never read as "not paid": that would show a buy button to a paying customer.
  if (!response.ok) throw new BackendUnavailableError(`Entitlement lookup returned ${response.status}`);
  return (await response.json()).map((row) => row.product_key).filter((key) => PRODUCTS[key]);
}

function unlocksBook(products, book) {
  return products.some((key) => PRODUCTS[key].books.includes(book));
}

async function stripeGet(path) {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    headers: { Authorization: `Bearer ${required('STRIPE_SECRET_KEY')}` }
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error?.message || `Stripe returned ${response.status}`);
  return body;
}

async function userIdForEmail(email) {
  const response = await supabase('/rest/v1/rpc/course_user_id_for_email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_email: email })
  });
  if (!response.ok) throw new Error(`Account lookup failed: ${await response.text()}`);
  return response.json();
}

/* The account a checkout session pays for: the signed-in member who started it, or for a
   guest checkout, the account for the email they paid with (created if it doesn't exist). */
async function courseUserForSession(session) {
  const userId = session.metadata?.supabase_user_id || session.client_reference_id;
  if (userId) return { id: userId, guest: false };
  const email = session.customer_details?.email;
  if (!email) throw new Error('Checkout session has no customer email.');
  const existing = await userIdForEmail(email);
  if (existing) {
    await claimUnconfirmedAccount(existing);
    return { id: existing, email, guest: true };
  }
  const created = await supabase('/auth/v1/admin/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, email_confirm: true })
  });
  if (created.ok) return { id: (await created.json()).id, email, guest: true };
  // Lost a race with the webhook or the return page creating the same account.
  const raced = await userIdForEmail(email);
  if (raced) return { id: raced, email, guest: true };
  throw new Error(`Could not create course account: ${await created.text()}`);
}

/* Anyone can start a sign-up with any email, so an account that never confirmed its email
   may have a password set by a stranger. When a guest pays with that email, the payment
   proves they own it: confirm the email and replace that password with a random one, so
   only the buyer can get in (they set their own after checkout). */
async function claimUnconfirmedAccount(userId) {
  const lookup = await supabase(`/auth/v1/admin/users/${encodeURIComponent(userId)}`);
  if (!lookup.ok) throw new Error(`Account lookup failed: ${await lookup.text()}`);
  const user = await lookup.json();
  if (user.email_confirmed_at) return;
  const update = await supabase(`/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email_confirm: true, password: crypto.randomBytes(32).toString('base64url'), user_metadata: { has_password: false } })
  });
  if (!update.ok) throw new Error(`Could not secure unconfirmed account: ${await update.text()}`);
}

async function grantAccess(session, userId) {
  // Checkout records which product was bought; sessions from before that existed were Book 1.
  const productKey = PRODUCTS[session.metadata?.product_key] ? session.metadata.product_key : DEFAULT_PRODUCT;
  const response = await supabase('/rest/v1/user_entitlements?on_conflict=user_id,product_key', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ user_id: userId, product_key: productKey, status: 'active', stripe_customer_id: session.customer, stripe_checkout_session_id: session.id, updated_at: new Date().toISOString() })
  });
  if (!response.ok) throw new Error(`Could not save access: ${await response.text()}`);
}

function stripeSignatureIsValid(payload, signature) {
  const secret = required('STRIPE_WEBHOOK_SECRET');
  // --- START webhook signature hardening ---
  const parts = (signature || '').split(',').map((item) => item.split('='));
  const timestamp = parts.find(([key]) => key === 't')?.[1];
  // Stripe sends one v1 per active signing secret, so there can be several while a secret is rolled.
  const candidates = parts.filter(([key]) => key === 'v1').map(([, value]) => Buffer.from(value || ''));
  if (!timestamp || !candidates.length) return false;
  // Reject old signatures so a captured request can't be replayed later.
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > SIGNATURE_TOLERANCE_SECONDS) return false;
  const expected = Buffer.from(crypto.createHmac('sha256', secret).update(`${timestamp}.${payload}`, 'utf8').digest('hex'));
  return candidates.some((actual) => actual.length === expected.length && crypto.timingSafeEqual(expected, actual));
  // --- END webhook signature hardening ---
}

module.exports = { json, unavailable, BackendUnavailableError, required, authenticatedUser, supabase, PRODUCTS, DEFAULT_PRODUCT, ownedProducts, unlocksBook, stripeGet, courseUserForSession, grantAccess, stripeSignatureIsValid };
