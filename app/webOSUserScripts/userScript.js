// webOS runs this inside every page the app opens (an undocumented feature), so
// it can tidy YouTube's TV page. If a TV ignores it, the app still works, with
// YouTube's normal menu. ES5: webOS 3 runs Chrome 38.
(function () {
  if (window.location.hostname !== 'www.youtube.com' || !/^\/tv\b/.test(window.location.pathname)) return;

  // Left menu, in order. Ids are YouTube's; anything not listed is removed.
  // The ones in ADDED aren't in YouTube's own menu: charts, and YouTube
  // Music's library pages, which are empty until you sign in. YouTube's general library, with its
  // watch history, is FElibrary; all YouTube playlists are FEplaylist_aggregation.
  var MENU = ['FEtopics_music', 'SEARCH', 'FEmusic_my_charts', 'FEmusic_my_playlists', 'FEmusic_my_albums',
    'FEmusic_my_songs', 'FEmusic_my_recent', 'FEmusic_my_library'];
  // The ids here are this script's own, and YouTube is asked for the real page
  // instead. With the real ids, YouTube moves you out of the menu as soon as you
  // reach the entry.
  var ADDED = {
    // Any chart playlist the page doesn't offer will do: showCharts replaces it.
    FEmusic_my_charts: { title: 'Charts', icon: 'TRENDING', page: 'VLPL4fGSI1pDJn6H1adzIM6ez64e8bHXKNTj' },
    FEmusic_my_playlists: { title: 'Playlists', icon: 'SUBSCRIPTIONS', page: 'FEmusic_liked_playlists' },
    FEmusic_my_albums: { title: 'Albums', icon: 'BOOKMARK', page: 'FEmusic_liked_albums' },
    FEmusic_my_songs: { title: 'Liked songs', icon: 'LIKE', page: 'FEmusic_liked_videos' },
    FEmusic_my_recent: { title: 'Recently played', icon: 'WATCH_HISTORY', page: 'FEmusic_last_played' },
    FEmusic_my_library: { title: 'Music library', icon: 'YOUTUBE_MUSIC', page: 'FEmusic_library_landing' }
  };
  // Playlists by YouTube Music Global Charts, which YouTube keeps up to date. For
  // each country (ZZ: global): Top 100 Songs, then Daily Top Music Videos.
  var CHART_PREFIX = 'VLPL4fGSI1pDJn';
  var CHARTS = {
    AE: '71VxNxT-PpECxHCVv8T-oX 4NCd11e_ojTI-hjP8BZ3P2',
    AR: '4Kd7YEG9LbUqvt64PLs9Fo 7fvWchioTU4Hr694rakoFq',
    AT: '6fFTVP30alDfSDAkEtHaNr 6nTXyI93uhQ1PQcd2TNr_9',
    AU: '7xvYy-bP6UFeG5tITQgScd 49oJBiBD2zBmiVPhcBEZ8M',
    BE: '64Up8Ds5BXizLBFZ922jHj 4wJiy11zqxdQZfrFdiKnC5',
    BO: '5Vi4RJX33LnETbjMhmPc9V 6DmO5O4cz4RKP8LKEoqdBs',
    BR: '7rGBE8kEC0CqTa1nMh9AKB 42DKxDs-EK72Yqz8rNEvPP',
    CA: '57Q7WbODbmXjyjgXi0BTyD 67AtQMtNrtei-THhjTi2is',
    CH: '6Nhmcqn4xr769wwoMmS3DI 6CDjLKiiQHm5RaQyG6Bfn4',
    CL: '777t00zYu_BKjXHUdhkXH9 6azVrDd92CNW7SGzJWulAE',
    CO: '6CW97F1vSZOkoU7k7VsYk9 6J8V3F1Nfgigbyrhd2fhgI',
    CR: '6U9fUfBkfy3uyXE7Rtvo4b 7_O1pt-rU-poe6hCMWPHrG',
    CZ: '5wV1AgglmIN_8okwTkz9WT 7AIBOQkpwbk1JXQmpjJ-EG',
    DE: '6KpOXlp0MH8qA9tngXaUJ- 5rJbsNK7m0YEDZd7sK4cp_',
    DK: '51jFsgXEIR7WdKBychJiMU 5__GyM3DUmhCJZtXN5-VX3',
    DO: '4C36SQoHh9fII-EXde2i3k 4uBaDGaR83SYz2M3LtVBjH',
    EC: '7K4bdLZJ5GppzLDAihF58q 7ZvM15DluGwq1KLe-yoAnr',
    EE: '7uCBUO9GemJda1xfqmvV7_ 5X53VF9HSqcRDOIIbWBMuX',
    EG: '510j-1L8bMgKTyeRwPrXWY 7_GnLswAnmeMCCeShoAy2w',
    ES: '6sMPCoD7PdSlEgyUylgxuT 70HL5aWGmCq6gQf2qUrh53',
    FI: '4T5TECl_90hfJsPUu1yi2y 5I2_irSsrF0MJpSBdDTjKB',
    FR: '7bK3y1Hx-qpHBqfr6cesNs 4jkpIghTDva5AhM3tkkwc9',
    GB: '6_f5P3MnzXg9l3GDfnSlXa 6vTu7hGDifnY39hfhuNTgt',
    GT: '7NCQ_U0nwlhidgZ8E3uBQw 4DXmz866hkWJ1o2-RvZLl4',
    HK: '4jXaIjA8PNyOkIBmMWjNF9 6mlLn-G3Wy5IkOy0c6vAWp',
    HN: '5ZVtAKP9-OKnn09CJ-Znpt 6Ceo0zCGirsevggp-4h7wK',
    HU: '6K3QY1nHyhOGQqNCBGbMKi 59QrSY-qXp-MCr1ZkgiIMO',
    ID: '5ObxTlEPlkkornHXUiKX1z 4lW6MJA2q37CfnraqAizqE',
    IE: '5S_UFt83P-RlBC4CR3JYuo 5N_ks_uVRlLZK4BQwokWxw',
    IL: '4ECcNLNscMAPND-Degbd5N 40HnUeplGxSQCiEo6X49co',
    IN: '4pTWyM3t61lOyZ6_4jcNOw 5oibdgJt8Hy0-dr2B7kSs2',
    IS: '6pwJw_mb31TUqc9C_gpskG 6ALJAdeGsIt8B_lDlCbMUe',
    IT: '5JiDypHxveEplQrd7XQMlX 4BS_9asdKGOdwGJr-5JJVu',
    JP: '4-UIb6RKHdxam-oAUULIGB 5cKcVCiye7vSc7fpUkPVEi',
    KE: '7z-3xqv1Ujjobcy2pjpZAA 4wHSFMuVhQW54RmaH96zqv',
    KR: '6jXS_Tv_N9B8Z0HTRVJE0m 6Q7vxp4-2ETPMtSuAPuZ8Y',
    LU: '4ie_xg2ndQYSEeZrFYvkQf 6noVUo_L39FFy-iXf3vt0M',
    MX: '6fko1AmNa_pdGPZr5ROFvd 6J_wL2E_YUjJ8GLv_UBUl4',
    MY: '75jVGfyUmvCNB21v_Z4-b- 7YNomnbWJafeiSD0Njd_E0',
    NG: '6Au0oeuQPsd1iFyiU8Br9I 6m_9rWS8nos4bUc9wrYqIe',
    NI: '7eCAxG3AuCuottnW_D5C5w 78VK6LRGnCi_gPtKEU2gLf',
    NL: '7CXu1B1U0lYQ0qfPB9TVfa 4lR7fy0VR1x0aqIz91ikA2',
    NO: '7ywehQhyuuPWo3ayrdSOHn 49zGLJljyGaRKxFOioh_G7',
    NZ: '6SZ8psSiS6j-QgUACJK4gC 6yAau5xfZshj4K2Bq18X6p',
    PA: '4G4B-V4UTrxD7l5mE9cPS- 5WST6qHnp-voASc7esEnhW',
    PE: '4k5jOJjYpq8pluME-gNAnh 4pUfp4kzYqLnPcm5uaXjzt',
    PH: '4TGgtEDLeFOonvba_jrsdc 6Om_YVOh3AFFutgCzWQkk2',
    PL: '68fmsRw9f6g-NzU5UA45v1 4EB1b0AiAsDBbx3UNs8p9Z',
    PT: '7H0X0bZN4C-I6YeldOvPku 7B6QcArc934RKz42uusH2P',
    PY: '5G0B8V2PSgs7O9EA4gF5m_ 4OjY5BoqBJEbVr0Bj3DVhc',
    RO: '5G2T6hrqwSS7ajUA7y4S5l 5g03bDx6iOtIvqzUJPSsqq',
    RS: '79dpGvfySMY9w43BluD4lI 4bQtK4Z5n8vxBX77mrp6Hj',
    RU: '5C8dBiYt0BTREyCHbZ47qc 6PdL-nb0NaA0lAwyzsJ9XX',
    SA: '7xNK-XdqvCsqa7I8Nx3IyW 5sThd6pzoifFB4ilP2N9fv',
    SE: '7S_JFSuBHol2RH9WphaqzS 7OJO4mu2uckgIkw825l8DS',
    SG: '4o2QztY4I1iUtmlVWVp8Ta 48xDvYtQitKcVWbBXFXxoK',
    SV: '6ALv-WRypOl0nGaLgtW6nC 6sgLr80JsLW__MmAiZbPa_',
    TH: '5gHpWhR17s41BbppFJFf08 4Luc7rPUxkSrDNyAzvBfji',
    TR: '5tdVDtIAZArERm_vv4uFCR 6K25Wo9fqy6bQLluWfvC61',
    TW: '68Qgd3kW_hKrqMhxAHz62W 6MIkp4QMHxyQjHqf_jAwJ0',
    TZ: '4CI0qH2JZYs2qGXo1itpCG 7vQOZ1go2Xnfy2ephcg-xW',
    UA: '4E_HoW5HB-w5vFPkYfo3dB 6_CLaOYbA2_n9-zYL_oAPp',
    UG: '56127QXqxGADbedOpL5z5R 6q7Gi5kw9HIPMoBr_86aLT',
    US: '6O1LS0XSdF3RyO0Rq_LDeI 61unMfmrUSz68RT8IFFnks',
    UY: '5caN5mlO8NWCPSyuHkQANg 4LSgyFO1kKYuEFm7VZpfPu',
    VN: '4bRKr6tjRWaGlqRg_zY_is 57DkisEwlIpcs9FAt5yudJ',
    ZA: '7xvqMZR_9OgljLcMQpuKXN 6eo1wmed5IGeEz8wNhbOjy',
    ZW: '7PWidyUayXX6-josrejRMG 6W3ly3Ze0XFW1ro4K-l_Vf',
    ZZ: '6puJdseH2Rt9sMvt9E2M4i 6t3TXLGiiJdD-sZbrG3tG0'
  };
  var country = 'ZZ';
  var MUSIC = '#/browse?c=FEtopics_music';
  var COLOUR_KEYS = { 403: MUSIC, 405: '#/browse?c=FEmusic_my_playlists' };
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

  function replaceText(node, from, to) {
    for (var key in node) {
      if (node[key] === from) node[key] = to;
      else if (node[key] && typeof node[key] === 'object') replaceText(node[key], from, to);
    }
  }

  // Copies YouTube's Music entry, so the new one has whatever it needs to show.
  function menuEntry(music, id) {
    var item = parse(stringify(music));
    var entry = item.guideEntryRenderer;
    var title = entry.formattedTitle || entry.title || {};
    var name = title.simpleText || (title.runs && title.runs[0] && title.runs[0].text) || title.content;
    if (name) replaceText(entry, name, ADDED[id].title);
    else entry.formattedTitle = { simpleText: ADDED[id].title };
    entry.icon = { iconType: ADDED[id].icon };
    entry.navigationEndpoint = { browseEndpoint: { browseId: id } };
    delete entry.isPrimary;
    return item;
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
    MENU.forEach(function (id, at) {
      if (ADDED[id] && !kept[at]) kept[at] = menuEntry(kept[0], id);
    });
    guide.items[0].guideSectionRenderer.items = kept.filter(Boolean);
    guide.items.length = 1;
  }

  function chartRow(title, code) {
    var ids = CHARTS[code].split(' ');
    var button = function (text, id) {
      return { gridButtonRenderer: {
        title: { runs: [{ text: text }] },
        icon: { iconType: 'TRENDING' },
        navigationEndpoint: { browseEndpoint: { browseId: CHART_PREFIX + id } }
      } };
    };
    return { shelfRenderer: {
      headerRenderer: { shelfHeaderRenderer: { avatarLockup: { avatarLockupRenderer: {
        title: { runs: [{ text: title }] }, size: 'AVATAR_LOCKUP_SIZE_SMALL'
      } } } },
      content: { horizontalListRenderer: {
        items: [button('Top 100 songs', ids[0]), button('Trending music videos', ids[1])],
        collapsedItemCount: 0,
        visibleItemCount: 0
      } }
    } };
  }

  // Puts the position before each song in a chart. YouTube sends a chart in parts
  // without positions, so remember which song had which.
  var positions = {};
  var lastPosition = 0;
  function numberSongs(tiles, isStart) {
    if (isStart) {
      positions = {};
      lastPosition = 0;
    }
    tiles.forEach(function (item) {
      var tile = item.tileRenderer;
      var to = tile && tile.onSelectCommand && tile.onSelectCommand.watchEndpoint;
      if (!to || ('VL' + to.playlistId).indexOf(CHART_PREFIX) !== 0) return;
      var at = positions[to.videoId] || (positions[to.videoId] = ++lastPosition);
      var title = tile.metadata.tileMetadataRenderer.title;
      if (title.runs) title.runs[0].text = at + '. ' + title.runs[0].text;
      else title.simpleText = at + '. ' + title.simpleText;
    });
  }

  // The Charts page: buttons that open the lists.
  function showCharts(reply) {
    var more = reply.continuationContents && reply.continuationContents.playlistVideoListContinuation;
    if (more && more.contents) numberSongs(more.contents, false);
    var page = reply.contents && reply.contents.tvBrowseRenderer;
    var surface = page && page.content && page.content.tvSurfaceContentRenderer;
    var columns = surface && surface.content && surface.content.twoColumnRenderer;
    var list = columns && columns.rightColumn && columns.rightColumn.playlistVideoListRenderer;
    if (!list) return;
    if ('VL' + list.playlistId !== ADDED.FEmusic_my_charts.page) {
      if (list.contents) numberSongs(list.contents, true);
      return;
    }
    var rows = [chartRow('Worldwide', 'ZZ')];
    if (country !== 'ZZ') rows.unshift(chartRow('Your country', country));
    surface.content = { sectionListRenderer: { contents: rows } };
  }

  function isSignedIn(guide) {
    var told = /"key":"logged_in","value":"([01])"/.exec(stringify(guide.responseContext || {}));
    if (told) return told[1] === '1';
    // Signed in, the entry is a guideAccountEntryRenderer instead.
    var top = guide.topbar && guide.topbar.guideSectionRenderer;
    var first = top && top.items && top.items[0];
    var entry = first && first.guideEntryRenderer;
    return !!first && !(entry && entry.icon && entry.icon.iconType === 'SIGN_IN');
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

  function rowOf(section) {
    var shelf = section && section.shelfRenderer;
    var row = shelf && shelf.content && shelf.content.horizontalListRenderer;
    return row && row.items ? row : null;
  }

  function isShort(item) {
    if (!item || typeof item !== 'object') return false;
    if (item.shelfRenderer) return /SHORTS/.test(item.shelfRenderer.tvhtml5ShelfRendererType);
    if (item.lockupViewModel) return item.lockupViewModel.contentType === 'LOCKUP_CONTENT_TYPE_SHORT';
    var tile = item.tileRenderer;
    return !!tile && (/SHORT/.test(tile.contentType) || /SHORT/.test(tile.style) ||
      !!(tile.onSelectCommand && tile.onSelectCommand.reelWatchEndpoint));
  }

  // Removes Shorts wherever they are in a reply, and rows left empty by that.
  function removeShorts(node) {
    if (!node || typeof node !== 'object') return;
    for (var key in node) {
      var value = node[key];
      if (Array.isArray(value)) {
        node[key] = value.filter(function (item) {
          if (isShort(item)) return false;
          var row = rowOf(item);
          var had = row && row.items.length;
          removeShorts(item);
          return !had || row.items.length > 0;
        });
      } else {
        removeShorts(value);
      }
    }
  }

  // Suggestions under a playing video aren't labelled as music or not, so all of
  // them go. Songs from the playlist being played stay.
  function removeSuggestions(watch, reply) {
    var list = watch.pivot && watch.pivot.sectionListRenderer;
    if (!list || !list.contents) return;
    var current = reply.currentVideoEndpoint && reply.currentVideoEndpoint.watchEndpoint;
    var playing = current && current.playlistId;
    list.contents = list.contents.filter(function (section) {
      var row = rowOf(section);
      if (!row || !row.items.length) return true;
      row.items = row.items.filter(function (item) {
        if (!item.tileRenderer && !item.lockupViewModel) return true;
        return !!playing && stringify(item).indexOf('"playlistId":"' + playing + '"') >= 0;
      });
      return row.items.length > 0;
    });
    // Without this, scrolling down would load more suggestions.
    if (!playing) delete list.continuations;
  }

  // Requests to YouTube are written with JSON.stringify.
  var stringify = JSON.stringify;
  JSON.stringify = function (body) {
    try {
      if (body && body.context && body.context.client) {
        // The country YouTube is using for this TV.
        if (CHARTS.hasOwnProperty(body.context.client.gl)) country = body.context.client.gl;
        var change = null;
        if (REPLACED.indexOf(body.browseId) >= 0) {
          change = { browseId: 'FEtopics_music' };
        } else if (ADDED.hasOwnProperty(body.browseId)) {
          change = { browseId: ADDED[body.browseId].page };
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
        // YouTube can otherwise resume straight into Shorts.
        value.startupBehaviours = (value.startupBehaviours || []).filter(function (b) { return !b.launchToShorts; });
        setTimeout(function () { openMusicAfterSignIn(value); }, 0);
      } else if (value && value.responseContext) {
        showCharts(value);
        if (/_SHORT|reelWatchEndpoint/.test(text)) removeShorts(value);
        if (/^#\/search/.test(window.location.hash)) tidySearch(value);
        var watch = value.contents && value.contents.singleColumnWatchNextResults;
        if (watch) removeSuggestions(watch, value);
      }
    } catch (e) { /* leave the page as YouTube made it */ }
    return value;
  };

  // Red: Music. Yellow: Playlists. YouTube handles the other colours itself.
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
