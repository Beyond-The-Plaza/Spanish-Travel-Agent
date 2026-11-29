const { json, unavailable, supabase, stripeGet, courseUserForSession, grantAccess } = require('./_course');

// Long enough to finish checkout and land back on the site; a stale session id can't sign anyone in.
const SIGN_IN_WINDOW_SECONDS = 60 * 60;

/* A guest buyer comes back from Stripe with their checkout session id. Swap it, once,
   for a sign-in token for the account their payment unlocked. */
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed.' });
  try {
    const { sessionId } = JSON.parse(event.body || '{}');
    if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId || '')) return json(400, { error: 'Invalid checkout session.' });
    const session = await stripeGet(`checkout/sessions/${sessionId}`);
    if (session.status !== 'complete') return json(400, { error: 'Checkout was not completed.' });
    if (session.payment_status === 'unpaid') return json(202, { status: 'pending' });
    if (Date.now() / 1000 - session.created > SIGN_IN_WINDOW_SECONDS) return json(410, { error: 'This sign-in has expired. Log in with your email instead.' });

    const user = await courseUserForSession(session);
    // Members who were signed in when they bought don't need this, and their account email may differ.
    if (!user.guest) return json(400, { error: 'Log in with your email instead.' });
    // The webhook may not have arrived yet; granting here too is harmless and means they land unlocked.
    await grantAccess(session, user.id);

    const claim = await supabase(`/rest/v1/user_entitlements?stripe_checkout_session_id=eq.${encodeURIComponent(session.id)}&sign_in_claimed_at=is.null`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ sign_in_claimed_at: new Date().toISOString() })
    });
    if (!claim.ok) throw new Error(`Could not claim sign-in: ${await claim.text()}`);
    if (!(await claim.json()).length) return json(410, { error: 'This sign-in has already been used. Log in with your email instead.' });

    const link = await supabase('/auth/v1/admin/generate_link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'magiclink', email: user.email })
    });
    const data = await link.json();
    if (!link.ok) throw new Error(`Could not create sign-in: ${JSON.stringify(data)}`);
    const tokenHash = data.hashed_token || data.properties?.hashed_token;
    if (!tokenHash) throw new Error('Sign-in token missing from Supabase response.');
    return json(200, { tokenHash });
  } catch (error) {
    console.error('[checkout-sign-in]', error);
    if (error.code === 'BACKEND_UNAVAILABLE') return unavailable();
    return json(500, { error: 'Unable to sign you in automatically. Log in with your email instead.' });
  }
};
