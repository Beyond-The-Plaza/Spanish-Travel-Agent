/* "Get the app" on the homepage (index.html): installs the site as an app (PWA) straight away.
   Who can use it is decided inside the app (app.html): it asks for a log-in, and buyers only
   get the course. Chrome and Edge let the button open their install prompt; iPhone/iPad
   Safari, Firefox and Mac Safari don't, so there it shows how to add the app instead.
   Loaded in <head> (not deferred) so it's listening before the browser offers its prompt. */
(function () {
  // The homepage isn't part of the app, so inside the app go to the app's start page. Links can
  // land here in the app; and Chrome moves the page you install from into the new app window
  // *without reloading it*, so also catch the moment this page switches into app mode.
  const appMode = window.matchMedia('(display-mode: standalone)');
  if (appMode.matches || window.navigator.standalone === true) {
    window.location.replace('app.html');
    return;
  }
  appMode.addEventListener('change', function (event) {
    if (event.matches) window.location.replace('app.html');
  });

  let installPrompt = null;

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();   // no browser banner; the button opens the prompt instead
    installPrompt = event;
  });
  window.addEventListener('appinstalled', function () {
    installPrompt = null;
    showHelp('Installed! Open Beyond the Plaza from your home screen or app list.');
  });

  function isIos() {
    // iPadOS reports itself as a Mac, so also check for a touch screen.
    return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function showHelp(text) {
    const help = document.getElementById('install-help');
    if (!help) return;
    help.textContent = text;
    help.hidden = false;
  }

  async function getTheApp() {
    if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = null;   // each prompt can only be used once
      prompt.prompt();
      await prompt.userChoice;
      return;
    }
    // Home-screen apps on iPhone/iPad don't share Safari's login, so they log in once in the app.
    if (isIos()) return showHelp('In Safari, tap the Share button, then “Add to Home Screen”. Open the app and log in with your email and password.');
    showHelp('Open your browser’s menu and choose “Install app” or “Add to Home Screen”. Already installed? Open Beyond the Plaza from your home screen or app list.');
  }

  window.getTheApp = getTheApp;
}());
