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
  // Pages that fill up with your general YouTube videos; they show Music instead.
  var REPLACED = ['default', 'FEtopics', 'FEwhat_to_watch', 'FEsubscriptions'];
  // How YouTube labels search results that aren't music.
  var NOT_MUSIC = ['LOCKUP_CONTENT_TYPE_VIDEO', 'LOCKUP_CONTENT_TYPE_SHORT', 'LOCKUP_CONTENT_TYPE_CHANNEL'];
  var MUSIC_WORDS = /\b(music|songs?|album|playlist|lyrics|mix|remix|live|concert)\b/i;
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

  // Only removes results YouTube itself labels as something else. Anything it
  // doesn't recognise, ads included, is left as it is.
  function keepMusicResults(items) {
    return items.filter(function (item) {
      return !item.lockupViewModel || NOT_MUSIC.indexOf(item.lockupViewModel.contentType) < 0;
    });
  }

  function tidySearch(reply) {
    var list = reply.contents && reply.contents.sectionListRenderer;
    if (list && list.contents) {
      list.contents = list.contents.filter(function (section) {
        var shelf = section.shelfRenderer;
        var row = shelf && shelf.content && shelf.content.horizontalListRenderer;
        if (!row || !row.items || !row.items.length) return true;
        row.items = keepMusicResults(row.items);
        return row.items.length > 0;
      });
    }
    // Further results, loaded while scrolling.
    var more = reply.continuationContents && reply.continuationContents.horizontalListContinuation;
    if (more && more.items) more.items = keepMusicResults(more.items);
  }

  // Requests to YouTube are written with JSON.stringify.
  var stringify = JSON.stringify;
  JSON.stringify = function (body) {
    try {
      if (body && body.context && body.context.client) {
        var change = null;
        if (REPLACED.indexOf(body.browseId) >= 0) {
          change = { browseId: 'FEtopics_music' };
        } else if (typeof body.query === 'string' && body.query && !MUSIC_WORDS.test(body.query)) {
          change = { query: body.query + ' song' };
        }
        if (change) {
          var copy = {};
          for (var k in body) if (Object.prototype.hasOwnProperty.call(body, k)) copy[k] = body[k];
          for (var c in change) copy[c] = change[c];
          var args = Array.prototype.slice.call(arguments);
          args[0] = copy;
          return stringify.apply(this, args);
        }
      }
    } catch (e) { /* send the original */ }
    return stringify.apply(this, arguments);
  };

  var parse = JSON.parse;
  JSON.parse = function (text) {
    var value = parse.apply(this, arguments);
    try {
      if (value && value.items && value.topbar && String(text).indexOf('guideEntryRenderer') >= 0) {
        tidyMenu(value);
        setTimeout(function () { openMusicAfterSignIn(value); }, 0);
      } else if (value && value.responseContext && String(text).indexOf('LOCKUP_CONTENT_TYPE_') >= 0 &&
          /^#\/search/.test(window.location.hash)) {
        tidySearch(value);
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
