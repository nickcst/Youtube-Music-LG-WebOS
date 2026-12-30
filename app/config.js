// Don't use theme=m: after the first launch it only shows a "Ready to cast" screen.
window.APP_CONFIG = {
  // First launch: YouTube shows its sign-in screen here. Opening Music directly skips it.
  signInUrl: 'https://www.youtube.com/tv',
  url: 'https://www.youtube.com/tv#/browse?c=FEtopics_music',
  probe: 'https://www.youtube.com/favicon.ico'
};
