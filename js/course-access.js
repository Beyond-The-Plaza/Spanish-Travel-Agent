/* Global account and entitlement helpers for Beyond the Plaza. */
(function () {
  const config = window.BTP_COURSE_CONFIG || {};
  let client = null;
  let entitlement = { loaded: false, paid: false };
  // Read before Supabase consumes (and clears) the sign-in details in the address.
  const arrivedFromSignupLink = /(^#|&)type=signup(&|$)/.test(window.location.hash);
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
    updateAccountLink();
    window.dispatchEvent(new CustomEvent('btp:entitlement', { detail: entitlement }));
    return entitlement;
  }

  /* The header link reads "Log in" or "Account" depending on whether someone is signed in. */
  function updateAccountLink() {
    document.querySelectorAll('[data-account-link]').forEach((link) => {
      link.textContent = entitlement.signedIn ? 'Account' : 'Log in';
    });
  }

  /* This script loads in <head>, so anything that touches the page waits for <body>. */
  function whenPageReady(run) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
    else run();
  }

  /* Running as the installed app (home-screen / desktop app) rather than in a browser tab. */
  function isInstalledApp() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  /* Which purchase covers which book (mirrors PRODUCTS in netlify/functions/_course.js).
     Books: 1 = M1–M6 · 2 = M7–M11 · 3 = M12–M16. */
  const PRODUCT_BOOKS = { book1: [1], 'full-course': [1, 2, 3] };
  function unlocksBook(book, products = entitlement.products || []) {
    return products.some((key) => (PRODUCT_BOOKS[key] || []).includes(book));
  }

  const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
    // has_password is stored on the account when they choose a password in the account pop-up.
    const account = { signedIn: true, email: session.user.email, hasPassword: Boolean(session.user.user_metadata?.has_password) };
    let response;
    try {
      response = await fetch('/.netlify/functions/access-status', {
        headers: { Authorization: `Bearer ${session.access_token}` }
      });
    } catch (error) {
      return entitlement = { loaded: true, paid: false, ...account, unavailable: true };
    }
    if (response.status >= 500) return entitlement = { loaded: true, paid: false, ...account, unavailable: true };
    if (!response.ok) return entitlement = { loaded: true, paid: false, ...account };
    const data = await response.json();
    if (data.paid && data.user) rememberUser(data.user.id);
    // `products` = what's unlocked ('book1', 'full-course'); older servers only said `paid` (= Book 1).
    const products = Array.isArray(data.products) ? data.products : (data.paid ? ['book1'] : []);
    return entitlement = { loaded: true, paid: Boolean(data.paid), products, ...account, user: data.user };
  }

  /* What each pop-up form does when submitted. The returned text is shown under the form. */
  const FORM_ACTIONS = {
    async login({ email, password }) {
      const { error } = await getClient().auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.status === 400 ? 'That email and password don’t match. Forgot your password? Use the link below.' : error.message);
      await refreshEntitlement();
      showPaywall();
    },
    // Also how a buyer who never chose a password gets one: the email link lets them set it.
    async forgot({ email }) {
      // Always the course page: on iPhone the email link opens in Safari, not the app, and
      // app.html sends browser visitors to the homepage, which would lose the reset link.
      const { error } = await getClient().auth.resetPasswordForEmail(email, { redirectTo: new URL('Splash-draftv3-parrot.html', window.location.href).href });
      if (error) throw error;
      return 'Check your inbox for a link to set your password.';
    },
    // Free account first, then they buy while signed in. The email is confirmed by a link
    // (so nobody can claim someone else's address), which opens the course page signed in.
    async signup({ name, email, password }) {
      const { data, error } = await getClient().auth.signUp({
        email, password,
        options: { data: { full_name: name, has_password: true }, emailRedirectTo: new URL('Splash-draftv3-parrot.html', window.location.href).href }
      });
      if (error) throw error;
      // Supabase answers an already-confirmed email with an empty identity list instead of an error.
      if (data.user && data.user.identities && data.user.identities.length === 0) throw new Error('There’s already an account with this email. Log in instead.');
      if (data.session) { await refreshEntitlement(); return showPaywall(); }   // confirmation switched off in Supabase
      openModal('Check your email', `<p>We sent a confirmation link to <strong>${escapeHtml(email)}</strong>. Click it to confirm your account, then come back and log in.</p>
        <button class="course-access__primary" type="button" data-course-action="login">Log in</button>`);
    },
    async password({ password }) {
      const { error } = await getClient().auth.updateUser({ password, data: { has_password: true } });
      if (error) throw error;
      await refreshEntitlement();
      return 'Password saved. Next time, log in with your email and password.';
    }
  };

  const PASSWORD_FIELD = `<label for="course-password">Password</label><input id="course-password" name="password" type="password" required minlength="8" autocomplete="new-password" placeholder="At least 8 characters">`;

  function passwordForm(button) {
    return `<form data-course-form="password">${PASSWORD_FIELD}<button class="course-access__primary" type="submit">${button}</button></form>`;
  }

  /* Signed-in members buy against their account; anyone else checks out as a guest
     and is signed in automatically when Stripe sends them back. */
  async function startCheckout(productKey = 'book1') {
    const supabase = getClient();
    if (!supabase) throw new Error('Course payments have not been configured yet.');
    const { data: { session } } = await supabase.auth.getSession();
    const headers = { 'Content-Type': 'application/json' };
    if (session) headers.Authorization = `Bearer ${session.access_token}`;
    const response = await fetch('/.netlify/functions/create-checkout-session', {
      method: 'POST',
      headers,
      body: JSON.stringify({ productKey })
    });
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('Checkout is not available on this deployment yet. Publish this branch through Netlify, where the secure payment function can run.');
    }
    const data = await response.json();
    if (data.code === 'not_available') throw new Error(data.error);   // e.g. that option's price isn't set up yet
    if (response.status === 409) { await refreshEntitlement(); showPaywall(); return; }   // they already own it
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
      const trigger = event.target.closest('[data-course-action]');
      const action = trigger?.dataset.courseAction;
      if (action === 'close') return modal.remove();
      if (action === 'login') { event.preventDefault(); return showLogin(); }
      if (action === 'forgot') { event.preventDefault(); return showForgot(); }
      if (action === 'signup') { event.preventDefault(); return showSignup(); }
      if (action === 'logout') {
        await getClient().auth.signOut();
        // Reload so no paid lesson stays on screen after signing out. In the installed app,
        // go back to its home screen, which asks them to log in (the app has no free preview).
        if (isInstalledApp()) return window.location.assign('app.html');
        return window.location.reload();
      }
      if (action !== 'checkout') return;
      event.preventDefault();
      // data-product picks the option: 'book1' (default) or 'full-course'.
      try { message.textContent = 'Opening secure checkout…'; await startCheckout(trigger.dataset.product); } catch (error) { message.textContent = error.message; }
    });
    const form = modal.querySelector('form');
    if (form) form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      message.textContent = '';
      try {
        message.textContent = (await FORM_ACTIONS[form.dataset.courseForm](Object.fromEntries(new FormData(form)))) || '';
      } catch (error) { message.textContent = error.message; }
      finally { submit.disabled = false; }
    });
    return modal;
  }

  async function showPaywall() {
    if (!entitlement.loaded) await refreshEntitlement();
    if (entitlement.paid) {
      // A guest buyer arrives signed in but without a password; this is the moment to set one.
      const setPassword = entitlement.hasPassword ? '' : `<p>Set a password so you can log in on any device.</p>${passwordForm('Save password')}`;
      if (unlocksBook(3)) return openModal('You’re in', `<p>You have lifetime access to the full course: every book, including new modules as they’re released.</p>${setPassword}`);
      return openModal('You’re in', `<p>You have lifetime access to Book 1 (Modules 1–6).</p>${setPassword}
        <p class="course-access__alt">Want everything? <a href="#" data-course-action="checkout" data-product="full-course">Unlock the full course</a></p>`);
    }
    // Can't tell whether they've paid, so never offer a purchase here.
    if (entitlement.unavailable) return openModal('Temporarily unavailable', '<p>We can’t reach the course service right now. Please try again shortly.</p>');
    const login = entitlement.signedIn ? '' : '<p class="course-access__alt">Already bought it? <a href="#" data-course-action="login">Log in</a></p>';
    openModal('Unlock the Plaza', `<p>Here are your options for unlocking more interactive lessons, with audio (and soon, a voice coach!). One payment, no subscription.</p>
      <div class="course-access__options">
        <div class="course-access__option course-access__option--recommended">
          <span class="course-access__badge">Recommended</span>
          <button class="course-access__primary" type="button" data-course-action="checkout" data-product="book1">Unlock Book 1</button>
          <p class="course-access__option-desc"><strong>Modules 1–6 · Beginner Track.</strong> Module 1 is free for everyone, so you can try it first.</p>
        </div>
        <div class="course-access__option">
          <button class="course-access__secondary" type="button" data-course-action="checkout" data-product="full-course">Unlock Full Course</button>
          <p class="course-access__option-desc"><strong>Lifetime access to every module and book,</strong> including the Intermediate Track (M6–M11) and the Advanced Track (M12–M16) as they’re released.</p>
        </div>
      </div>
      <p class="course-access__alt"><a href="outline.html" target="_blank" rel="noopener">See the full course map →</a></p>${login}`);
  }

  async function showLogin(intro = 'Log in with the email you used at checkout.') {
    if (!entitlement.loaded) await refreshEntitlement();
    if (entitlement.signedIn) return showAccount();
    openModal('Log in', `<p>${intro}</p>
      <form data-course-form="login"><label for="course-email">Email address</label><input id="course-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com">
        <label for="course-password">Password</label><input id="course-password" name="password" type="password" required autocomplete="current-password">
        <button class="course-access__primary" type="submit">Log in</button></form>
      <p class="course-access__alt"><a href="#" data-course-action="forgot">Forgot your password, or never set one?</a></p>
      <p class="course-access__alt">New here? <a href="#" data-course-action="signup">Sign up</a></p>`);
  }

  async function showSignup() {
    if (!entitlement.loaded) await refreshEntitlement();
    if (entitlement.signedIn) return showPaywall();
    openModal('Sign up', `<p>Create your account, then unlock Book 1.</p>
      <form data-course-form="signup"><label for="course-name">Name</label><input id="course-name" name="name" type="text" required autocomplete="name">
        <label for="course-email">Email address</label><input id="course-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com">
        ${PASSWORD_FIELD}
        <button class="course-access__primary" type="submit">Create account</button></form>
      <p class="course-access__alt">Already have an account? <a href="#" data-course-action="login">Log in</a></p>`);
  }


  function showForgot(intro = 'Enter the email you used at checkout and we’ll send you a link to set your password.') {
    openModal('Set your password', `<p>${intro}</p>
      <form data-course-form="forgot"><label for="course-email">Email address</label><input id="course-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com"><button class="course-access__primary" type="submit">Email me a link</button></form>
      <p class="course-access__alt"><a href="#" data-course-action="login">Back to log in</a></p>`);
  }

  async function showAccount() {
    if (!entitlement.loaded) await refreshEntitlement();
    if (!entitlement.signedIn) return showLogin();
    const access = unlocksBook(3) ? 'You have the full course.' : unlocksBook(1) ? 'You have Book 1 (Modules 1–6).' : 'This account hasn’t unlocked any modules yet.';
    openModal('Your account', `<p>Signed in as <strong>${escapeHtml(entitlement.email || '')}</strong>. ${access}</p>
      ${passwordForm(entitlement.hasPassword ? 'Change password' : 'Set a password')}
      <p class="course-access__alt"><a href="#" data-course-action="logout">Log out</a></p>`);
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
      if (signIn === 'pending') return showForgot('Your payment is still processing. Once it completes, enter the email you used at checkout and we’ll send you a link to set your password.');
      if (signIn === 'failed') return showForgot('Your payment went through. Enter the email you used at checkout and we’ll send you a link to set your password and start learning.');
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

  window.courseAccess = { refreshEntitlement, showPaywall, showLogin, showSignup, showAccount, startCheckout, unlocksBook, fetchLesson, getCachedLesson, cacheLesson, clearLessonCache, get entitlement() { return entitlement; } };
  if (configured()) {
    getClient().auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') { forgetUser(); clearLessonCache(); }
      // Deferred: supabase-js holds its auth lock during this callback, so awaiting getSession() here can deadlock.
      setTimeout(refreshEntitlement, 0);
      // They followed a "set your password" email link and are now signed in.
      if (event === 'PASSWORD_RECOVERY') whenPageReady(() => openModal('Set your password', `<p>Choose a password for your account.</p>${passwordForm('Save password')}`));
    });
    refreshEntitlement();
    whenPageReady(updateAccountLink);
    whenPageReady(handleCheckoutReturn);
    // Just confirmed their email from the sign-up link: they're signed in, so offer the course.
    if (arrivedFromSignupLink) whenPageReady(async () => {
      const access = await refreshEntitlement();
      if (access.signedIn && !access.paid) showPaywall();
    });
  }
}());
