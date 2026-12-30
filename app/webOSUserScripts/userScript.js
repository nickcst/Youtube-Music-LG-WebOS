// webOS runs this inside every page the app opens (an undocumented feature), so
// it can tidy YouTube's TV page. If a TV ignores it, the app still works, with
// YouTube's normal menu. ES5: webOS 3 runs Chrome 38.
(function () {
  if (window.location.hostname !== 'www.youtube.com' || !/^\/tv\b/.test(window.location.pathname)) return;

  // Left menu, in order. Ids are YouTube's; anything not listed is removed.
  // Others: FEtopics (Home), FEsubscriptions, FEtopics_podcasts, FEtopics_live.
  var MENU = ['FEtopics_music', 'SEARCH', 'FElibrary'];
  var MUSIC = '#/browse?c=FEtopics_music';
  var COLOUR_KEYS = { 403: MUSIC, 405: '#/browse?c=FElibrary' };
  var checkedStart = false;

  function entryId(item) {
    var to = item.guideEntryRenderer && item.guideEntryRenderer.navigationEndpoint;
    if (!to) return null;
    return to.searchEndpoint ? 'SEARCH' : to.browseEndpoint && to.browseEndpoint.browseId;
  }

  function tidyMenu(guide) {
    var kept = [];
    guide.items.forEach(function (section) {
      var items = section.guideSectionRenderer && section.guideSectionRenderer.items;
      (items || []).forEach(function (item) {
        var at = MENU.indexOf(entryId(item));
        if (at >= 0) kept[at] = item;
      });
    });
    // If YouTube changes its format, leave the menu alone rather than break it.
    if (!kept[0]) return;
    guide.items[0].guideSectionRenderer.items = kept.filter(Boolean);
    guide.items.length = 1;
  }

  function isSignedIn(guide) {
    var top = guide.topbar && guide.topbar.guideSectionRenderer;
    var entry = top && top.items && top.items[0] && top.items[0].guideEntryRenderer;
    return !!entry && !!entry.icon && entry.icon.iconType !== 'SIGN_IN';
  }

  // Signing in lands on YouTube's Home; go to Music instead, once.
  function openMusicAfterSignIn(guide) {
    if (checkedStart || !isSignedIn(guide)) return;
    checkedStart = true;
    if (/^(#\/?)?$/.test(window.location.hash)) window.location.hash = MUSIC;
  }

  var parse = JSON.parse;
  JSON.parse = function (text) {
    var value = parse.apply(this, arguments);
    try {
      if (value && value.items && value.topbar && String(text).indexOf('guideEntryRenderer') >= 0) {
        tidyMenu(value);
        setTimeout(function () { openMusicAfterSignIn(value); }, 0);
      }
    } catch (e) { /* keep YouTube's own menu */ }
    return value;
  };

  // Red: Music. Yellow: Library. YouTube handles the other colours itself.
  ['keydown', 'keyup'].forEach(function (type) {
    window.addEventListener(type, function (e) {
      var hash = COLOUR_KEYS[e.keyCode];
      if (!hash) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (type === 'keydown') window.location.hash = hash;
    }, true);
  });
})();
