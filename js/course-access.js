/* Global account and entitlement helpers for Beyond the Plaza. */
(function () {
  const config = window.BTP_COURSE_CONFIG || {};
  let client = null;
  let entitlement = { loaded: false, paid: false };
  const CHECKOUT_POLL_ATTEMPTS = 10;
  const CHECKOUT_POLL_MS = 3000;

  function configured() {
    return Boolean(config.supabaseUrl && config.supabaseAnonKey && window.supabase);
  }

  function getClient() {
    if (!configured()) return null;
    if (!client) client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
    return client;
  }

  /* Re-checks access and announces it, so the page can update (e.g. switcher padlocks). */
  async function refreshEntitlement() {
    await loadEntitlement();
    window.dispatchEvent(new CustomEvent('btp:entitlement', { detail: entitlement }));
    return entitlement;
  }

  async function loadEntitlement() {
    // Supabase settings missing = a real configuration problem. The supabase-js script simply
    // not loading (offline, blocked CDN) is an outage and must not look like "not paid".
    if (!config.supabaseUrl || !config.supabaseAnonKey) return entitlement = { loaded: true, paid: false, configurationRequired: true };
    const supabase = getClient();
    if (!supabase) return entitlement = { loaded: true, paid: false, unavailable: true };
    let session;
    try {
      ({ data: { session } } = await supabase.auth.getSession());
    } catch (error) {
      return entitlement = { loaded: true, paid: false, unavailable: true };
    }
    if (!session) return entitlement = { loaded: true, paid: false, signedIn: false };
    let response;
    try {
      response = await fetch('/.netlify/functions/access-status', {
        headers: { Authorization: `Bearer ${session.access_token}` }
      });
    } catch (error) {
      return entitlement = { loaded: true, paid: false, signedIn: true, unavailable: true };
    }
    if (response.status >= 500) return entitlement = { loaded: true, paid: false, signedIn: true, unavailable: true };
    if (!response.ok) return entitlement = { loaded: true, paid: false, signedIn: true };
    const data = await response.json();
    if (data.paid && data.user) rememberUser(data.user.id);
    return entitlement = { loaded: true, paid: Boolean(data.paid), signedIn: true, user: data.user };
  }

  async function sendMagicLink(email) {
    const supabase = getClient();
    if (!supabase) throw new Error('Course accounts have not been configured yet.');
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin + window.location.pathname }
    });
    if (error) throw error;
  }

  /* Signed-in members buy against their account; anyone else checks out as a guest
     and is signed in automatically when Stripe sends them back. */
  async function startCheckout() {
    const supabase = getClient();
    if (!supabase) throw new Error('Course payments have not been configured yet.');
    const { data: { session } } = await supabase.auth.getSession();
    const headers = { 'Content-Type': 'application/json' };
    if (session) headers.Authorization = `Bearer ${session.access_token}`;
    const response = await fetch('/.netlify/functions/create-checkout-session', {
      method: 'POST',
      headers,
      body: JSON.stringify({ productKey: config.courseProductKey })
    });
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('Checkout is not available on this deployment yet. Publish this branch through Netlify, where the secure payment function can run.');
    }
    const data = await response.json();
    if (response.status === 409) { await refreshEntitlement(); showPaywall(); return; }
    if (!response.ok) throw new Error(data.error || 'Unable to start checkout.');
    window.location.assign(data.url);
  }

  function openModal(title, body) {
    const existing = document.getElementById('course-access-modal');
    if (existing) existing.remove();
    const modal = document.createElement('div');
    modal.id = 'course-access-modal';
    modal.className = 'course-access';
    modal.innerHTML = `<div class="course-access__scrim" data-course-action="close"></div><section class="course-access__card" role="dialog" aria-modal="true" aria-labelledby="course-access-title"><button class="course-access__close" aria-label="Close" data-course-action="close">×</button><div class="course-access__eyebrow">Beyond the Plaza</div><h2 id="course-access-title">${title}</h2>${body}<p class="course-access__message" aria-live="polite"></p></section>`;
    document.body.appendChild(modal);
    const message = modal.querySelector('.course-access__message');
    modal.addEventListener('click', async (event) => {
      const action = event.target.closest('[data-course-action]')?.dataset.courseAction;
      if (action === 'close') return modal.remove();
      if (action === 'login') { event.preventDefault(); return showLogin(); }
      if (action !== 'checkout') return;
      try { message.textContent = 'Opening secure checkout…'; await startCheckout(); } catch (error) { message.textContent = error.message; }
    });
    const form = modal.querySelector('form');
    if (form) form.addEventListener('submit', async (event) => {
      event.preventDefault();
      try {
        await sendMagicLink(form.querySelector('input').value);
        message.textContent = 'Check your inbox for your sign-in link.';
      } catch (error) { message.textContent = error.message; }
    });
    return modal;
  }

  async function showPaywall() {
    if (!entitlement.loaded) await refreshEntitlement();
    if (entitlement.paid) return openModal('You’re in', '<p>You have full access to every module.</p>');
    // Can't tell whether they've paid, so never offer a purchase here.
    if (entitlement.unavailable) return openModal('Temporarily unavailable', '<p>We can’t reach the course service right now. Please try again shortly.</p>');
    const login = entitlement.signedIn ? '' : '<p class="course-access__alt">Already bought it? <a href="#" data-course-action="login">Log in</a></p>';
    openModal('Unlock the full course', `<p>Lifetime access to every lesson, with audio and interactive practice.</p>
      <button class="course-access__primary" data-course-action="checkout">Unlock full course</button>${login}`);
  }

  async function showLogin(intro = 'Enter the email you used at checkout and we’ll send you a secure sign-in link.') {
    if (!entitlement.loaded) await refreshEntitlement();
    if (entitlement.signedIn) return showPaywall();
    openModal('Log in', `<p>${intro}</p>
      <form><label for="course-email">Email address</label><input id="course-email" type="email" required placeholder="you@example.com"><button class="course-access__primary" type="submit">Send sign-in link</button></form>`);
  }

  /* Swaps the paid checkout session for a one-time sign-in token, so a guest buyer
     comes back already signed in. Returns 'ok', 'pending' or 'failed'. */
  async function signInAfterCheckout(checkoutSessionId) {
    try {
      const response = await fetch('/.netlify/functions/checkout-sign-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: checkoutSessionId })
      });
      if (response.status === 202) return 'pending';
      if (!response.ok) return 'failed';
      const { tokenHash } = await response.json();
      const { error } = await getClient().auth.verifyOtp({ token_hash: tokenHash, type: 'magiclink' });
      return error ? 'failed' : 'ok';
    } catch (error) {
      return 'failed';
    }
  }

  /* Reads a one-shot URL flag and removes it, so a reload doesn't repeat the action. */
  function takeUrlParam(name) {
    const params = new URLSearchParams(window.location.search);
    const value = params.get(name);
    if (value === null) return null;
    params.delete(name);
    const query = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : '') + window.location.hash);
    return value;
  }

  /* Access is granted by the Stripe webhook, which can land a few seconds after the
     customer returns, so wait for it rather than offering the purchase again. */
  async function handleCheckoutReturn() {
    const status = takeUrlParam('checkout');
    const checkoutSessionId = takeUrlParam('session_id');
    if (status !== 'success') return;
    openModal('Thank you!', '<p>Confirming your payment…</p>');
    await refreshEntitlement();
    if (!entitlement.signedIn && checkoutSessionId) {
      const signIn = await signInAfterCheckout(checkoutSessionId);
      if (signIn === 'pending') return showLogin('Your payment is still processing. Once it completes, log in with the email you used at checkout.');
      if (signIn === 'failed') return showLogin('Your payment went through. Log in with the email you used at checkout to start learning.');
    }
    for (let attempt = 0; attempt < CHECKOUT_POLL_ATTEMPTS; attempt += 1) {
      await refreshEntitlement();
      if (entitlement.paid || entitlement.signedIn === false) return showPaywall();
      await new Promise((resolve) => setTimeout(resolve, CHECKOUT_POLL_MS));
    }
    openModal('Thank you!', '<p>Your payment is still being confirmed. Your access will appear here once it completes, so please check back in a few minutes.</p>');
  }

  async function fetchLesson(slug) {
    const supabase = getClient();
    if (!supabase) throw lessonError('Course service unavailable.', 0);
    let response;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw lessonError('Sign in required.', 401);
      response = await fetch(`/.netlify/functions/course-lesson?slug=${encodeURIComponent(slug)}`, {
        headers: { Authorization: `Bearer ${session.access_token}` }
      });
    } catch (error) {
      throw error.status ? error : lessonError('Course service unavailable.', 0);
    }
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw lessonError(data.error || 'This lesson is not available to your account.', response.status);
    }
    return response.text();
  }

  /* status: 0 = network failure, 401 = not signed in, 403 = not paid, 404 = not published, 5xx/503 = backend down */
  function lessonError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
  }

  /* ── Per-user lesson cache (IndexedDB) ────────────────────────────────
     Lets a paying member reopen steps 2+ without Supabase, including during an
     outage. Keyed by user id + slug and wiped on sign-out. Revalidated in the
     background by js/app.js, which drops it if access is revoked.
     Note: there is no expiry yet — add one to `cacheLesson`/`getCachedLesson`
     (compare `cachedAt`) if offline access should lapse after N days. */
  const CACHE_DB = 'btp-lessons';
  const CACHE_STORE = 'lessons';
  const LAST_USER_KEY = 'btp_uid';

  function rememberUser(id) { try { localStorage.setItem(LAST_USER_KEY, id); } catch (error) { /* private mode */ } }
  function forgetUser() { try { localStorage.removeItem(LAST_USER_KEY); } catch (error) { /* private mode */ } }
  function cacheUserId() {
    if (entitlement.user && entitlement.user.id) return entitlement.user.id;
    try { return localStorage.getItem(LAST_USER_KEY); } catch (error) { return null; }
  }

  function withStore(mode, run) {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error('IndexedDB unavailable'));
      const open = indexedDB.open(CACHE_DB, 1);
      open.onupgradeneeded = () => open.result.createObjectStore(CACHE_STORE);
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        const tx = db.transaction(CACHE_STORE, mode);
        const request = run(tx.objectStore(CACHE_STORE));
        tx.oncomplete = () => { db.close(); resolve(request ? request.result : undefined); };
        tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
      };
    });
  }

  async function getCachedLesson(slug) {
    const uid = cacheUserId();
    if (!uid) return null;
    try {
      const entry = await withStore('readonly', (store) => store.get(`${uid}:${slug}`));
      return entry && entry.html ? entry.html : null;
    } catch (error) { return null; }
  }

  async function cacheLesson(slug, html) {
    const uid = cacheUserId();
    if (!uid) return;
    try { await withStore('readwrite', (store) => store.put({ html, cachedAt: Date.now() }, `${uid}:${slug}`)); } catch (error) { /* cache is best-effort */ }
  }

  async function clearLessonCache() {
    try { await withStore('readwrite', (store) => store.clear()); } catch (error) { /* nothing to clear */ }
  }

  window.courseAccess = { refreshEntitlement, showPaywall, showLogin, startCheckout, fetchLesson, getCachedLesson, cacheLesson, clearLessonCache, get entitlement() { return entitlement; } };
  if (configured()) {
    getClient().auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') { forgetUser(); clearLessonCache(); }
      // Deferred: supabase-js holds its auth lock during this callback, so awaiting getSession() here can deadlock.
      setTimeout(refreshEntitlement, 0);
    });
    refreshEntitlement();
    // This script loads in <head>; the return modal needs <body> to exist first.
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', handleCheckoutReturn, { once: true });
    else handleCheckoutReturn();
  }
}());
