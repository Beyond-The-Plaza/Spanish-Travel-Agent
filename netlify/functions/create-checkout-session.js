const { json, unavailable, required, authenticatedUser, PRODUCTS, DEFAULT_PRODUCT, ownedProducts, unlocksBook } = require('./_course');

// Managed Payments (Stripe handles sales tax/VAT, fraud and order support) needs this preview version or later.
const STRIPE_API_VERSION = '2026-02-25.preview';

/* The Origin header is caller-supplied, so only send customers back to this site's own URLs. */
function siteOrigin(event) {
  const origin = event.headers.origin || event.headers.Origin;
  const own = [process.env.URL, process.env.DEPLOY_PRIME_URL, process.env.DEPLOY_URL];
  return own.includes(origin) ? origin : required('URL');
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed.' });
  try {
    // Which option was chosen: 'book1' (Book 1) or 'full-course' (every book).
    const { productKey = DEFAULT_PRODUCT } = JSON.parse(event.body || '{}');
    const product = PRODUCTS[productKey];
    if (!product) return json(400, { error: 'Unknown course option.' });
    // A price that isn't set up yet (e.g. the full course before launch) is a clear "not yet", not a crash.
    const priceId = process.env[product.priceEnv];
    if (!priceId) return json(409, { error: 'This option isn’t available yet. Please check back soon.', code: 'not_available' });

    // Signing in is optional: guests pay first and are signed in when Stripe sends them back.
    const user = await authenticatedUser(event);
    // Don't sell what they already have (Book 1 owners can still upgrade to the full course).
    if (user) {
      const owned = await ownedProducts(user.id);
      if (product.books.every((book) => unlocksBook(owned, book))) return json(409, { error: 'You already have this.', code: 'already_paid' });
    }
    const origin = siteOrigin(event);
    const form = new URLSearchParams({
      mode: 'payment',
      'line_items[0][price]': priceId,
      'line_items[0][quantity]': '1',
      'managed_payments[enabled]': 'true',
      // Tells the webhook and the return page which product this purchase unlocks.
      'metadata[product_key]': productKey,
      // Shows an "Add promotion code" field on Stripe's checkout page (codes are made in the Stripe dashboard).
      allow_promotion_codes: 'true',
      success_url: `${origin}/Splash-draftv3-parrot.html?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/Splash-draftv3-parrot.html?checkout=cancelled`
    });
    if (user) {
      form.set('customer_email', user.email);
      form.set('client_reference_id', user.id);
      form.set('metadata[supabase_user_id]', user.id);
    }
    const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${required('STRIPE_SECRET_KEY')}`, 'Content-Type': 'application/x-www-form-urlencoded', 'Stripe-Version': STRIPE_API_VERSION },
      body: form
    });
    const session = await response.json();
    if (!response.ok) throw new Error(session.error?.message || 'Stripe could not create checkout.');
    return json(200, { url: session.url });
  } catch (error) {
    console.error('[create-checkout-session]', error);
    if (error.code === 'BACKEND_UNAVAILABLE') return unavailable();
    return json(500, { error: 'Unable to start checkout.' });
  }
};
