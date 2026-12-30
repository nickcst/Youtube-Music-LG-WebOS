// ES5 only: webOS 3 TVs run Chrome 38.
(function () {
  var cfg = window.APP_CONFIG;
  var PROBE_TIMEOUT = 10000;
  var RETRY_DELAY = 5000;
  var KEY_BACK = 461;
  var attempt = 0;
  var retryTimer;

  function show(id) {
    document.getElementById('loading').style.display = id === 'loading' ? 'block' : 'none';
    document.getElementById('error').style.display = id === 'error' ? 'block' : 'none';
    if (id === 'error') document.getElementById('retry').focus();
  }

  function startUrl() {
    try {
      if (window.localStorage.getItem('launched')) return cfg.url;
      window.localStorage.setItem('launched', '1');
      return cfg.signInUrl;
    } catch (e) {
      return cfg.url;
    }
  }

  // Navigating while offline would strand the user on a browser error page,
  // so check that the site is reachable first.
  function connect() {
    var current = ++attempt;
    clearTimeout(retryTimer);

    function finish(online) {
      if (current !== attempt) return;
      attempt++;
      clearTimeout(timeout);
      if (online) {
        // replace() keeps this page out of history, so Back never returns here.
        window.location.replace(startUrl());
      } else {
        show('error');
        retryTimer = setTimeout(connect, RETRY_DELAY);
      }
    }

    var timeout = setTimeout(function () { finish(false); }, PROBE_TIMEOUT);
    var img = new Image();
    img.onload = function () { finish(true); };
    img.onerror = function () { finish(false); };
    img.src = cfg.probe + '?t=' + Date.now();
  }

  document.getElementById('retry').onclick = function () {
    show('loading');
    connect();
  };
  document.addEventListener('keydown', function (e) {
    if (e.keyCode === KEY_BACK) window.close();
  });
  connect();
})();
