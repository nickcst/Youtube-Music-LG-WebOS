// Runs the real launcher from file:// in Chromium with the network mocked.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { chromium } = require('playwright');

const page$ = 'file://' + path.join(__dirname, '../app/index.html');

// YouTube's own page throws when a script makes elements out of text. The pages in these
// tests may do that, but not the script, or it would only work here.
async function addUserScript(page) {
  await page.addInitScript(() => {
    // The script may press a key that the page then does this for, so only who calls it counts.
    const check = () => { if (/userScript\.js/.test(new Error().stack.split('\n')[3])) throw new TypeError("This document requires 'TrustedHTML' assignment."); };
    ['innerHTML', 'outerHTML'].forEach((name) => {
      const own = Object.getOwnPropertyDescriptor(Element.prototype, name);
      Object.defineProperty(Element.prototype, name, Object.assign({}, own, { set(text) { check(); own.set.call(this, text); } }));
    });
    const insert = Element.prototype.insertAdjacentHTML;
    Element.prototype.insertAdjacentHTML = function (where, text) { check(); insert.call(this, where, text); };
  });
  await page.addInitScript({ path: path.join(__dirname, '../app/webOSUserScripts/userScript.js') });
}

test('retries while offline, opens sign-in first and Music after that', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    let online = false;
    await page.route(/^https:/, (r) => {
      if (!online) return r.abort();
      if (r.request().url().includes('favicon')) {
        return r.fulfill({ path: path.join(__dirname, '../app/logo80.png') });
      }
      return r.fulfill({ contentType: 'text/html', body: 'tv page' });
    });
    await page.goto(page$);
    await page.waitForSelector('#error', { state: 'visible' });
    assert.equal(await page.evaluate(() => document.activeElement.id), 'retry');
    online = true;
    await page.keyboard.press('Enter');
    await page.waitForURL('https://www.youtube.com/tv');
    assert.equal(await page.textContent('body'), 'tv page');
    await page.goto(page$);
    await page.waitForURL('https://www.youtube.com/tv#/browse?c=FEtopics_music');
  } finally {
    await browser.close();
  }
});

test('menu script keeps only music entries and opens Music after sign-in', async () => {
  const browse = (id) => ({ guideEntryRenderer: { navigationEndpoint: { browseEndpoint: { browseId: id } }, title: { runs: [{ text: id }] }, label: id } });
  const search = { guideEntryRenderer: { navigationEndpoint: { searchEndpoint: { query: '' } } } };
  // Signed in, the account entry is of another kind.
  const guide = (items, icon, loggedIn) => JSON.stringify({
    responseContext: loggedIn && { serviceTrackingParams: [{ params: [{ key: 'logged_in', value: loggedIn }] }] },
    items: [{ guideSectionRenderer: { items } }],
    topbar: { guideSectionRenderer: { items: [icon ? { guideEntryRenderer: { icon: { iconType: icon } } } : { guideAccountEntryRenderer: {} }] } },
  });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: 'tv page' }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv');
    const ids = (json) => page.evaluate((j) => JSON.parse(j).items[0].guideSectionRenderer.items
      .map((i) => (i.guideEntryRenderer.navigationEndpoint.browseEndpoint || { browseId: 'search' }).browseId), json);
    const all = [search, browse('FEtopics'), browse('FElibrary'), browse('FEtopics_music'), browse('FEtopics_gaming')];

    const full = ['Home', 'search', 'FEmusic_my_library', 'FEmusic_my_charts', 'FEmusic_my_podcasts'];
    assert.deepEqual(await ids(guide(all, 'SIGN_IN')), full);
    await ids(guide(all, null, '0'));
    await page.waitForTimeout(100);
    assert.equal(new URL(page.url()).hash, '', 'the sign-in screen is left alone');
    const charts = await page.evaluate((j) => JSON.parse(j).items[0].guideSectionRenderer.items[2].guideEntryRenderer, guide(all, 'SIGN_IN'));
    assert.deepEqual([charts.title, charts.label], [{ runs: [{ text: 'Library' }] }, 'Library'], "names use YouTube's own format");
    assert.deepEqual(await ids(guide(all, null)), full);
    await page.waitForURL(/FEtopics_music/);
    assert.deepEqual(await ids(guide([browse('New')], 'X')), ['New'], 'unknown menus are left alone');
  } finally {
    await browser.close();
  }
});

test('search keeps music, and Home and Subscriptions load Music', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: 'tv page' }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/search?q=x');
    const sent = (body) => page.evaluate((b) => {
      const text = JSON.stringify(b);
      return { browseId: /"browseId":"([^"]*)"/.exec(text)?.[1], query: /"query":"([^"]*)"/.exec(text)?.[1], original: b.browseId || b.query };
    }, { context: { client: {} }, ...body });
    assert.equal((await sent({ browseId: 'FEsubscriptions' })).browseId, 'FEtopics_music');
    assert.equal((await sent({ browseId: 'default' })).browseId, 'FEtopics_music');
    assert.equal((await sent({ browseId: 'FElibrary' })).browseId, 'FElibrary');
    assert.deepEqual(await sent({ query: 'adele' }), { browseId: undefined, query: 'adele song', original: 'adele' });
    assert.equal((await sent({ query: 'jazz playlist' })).query, 'jazz playlist');

    const lockup = (t) => ({ lockupViewModel: { contentType: 'LOCKUP_CONTENT_TYPE_' + t } });
    const shelf = (...items) => ({ shelfRenderer: { content: { horizontalListRenderer: { items } } } });
    const other = { somethingElse: {} };
    const reply = JSON.stringify({ responseContext: {}, contents: { sectionListRenderer: { contents: [
      shelf(lockup('CHANNEL'), lockup('MUSIC'), lockup('VIDEO'), other, lockup('PLAYLIST')), shelf(lockup('SHORT')), other,
    ] } } });
    const read = () => page.evaluate((r) => JSON.parse(r).contents.sectionListRenderer.contents, reply);
    assert.deepEqual(await read(), [shelf(lockup('MUSIC'), other, lockup('PLAYLIST')), other]);
    const heading = (query) => page.evaluate((q) => {
      JSON.stringify({ context: { client: {} }, query: q });
      return JSON.parse(JSON.stringify({ responseContext: {}, contents: { sectionListRenderer: { contents: [{ shelfRenderer: {
        headerRenderer: { title: { simpleText: 'Search results for adele song' } } } }] } } }))
        .contents.sectionListRenderer.contents[0].shelfRenderer.headerRenderer.title.simpleText;
    }, query);
    assert.equal(await heading('adele'), 'Search results for adele');
    assert.equal(await heading('other'), 'Search results for adele song');

    const podcastTypes = (query) => page.evaluate((q) => {
      const sentQuery = JSON.parse(JSON.stringify({ context: { client: {} }, query: q })).query;
      const items = ['PODCAST', 'VIDEO', 'CHANNEL', 'SHORT'].map((t) => ({ lockupViewModel: { contentType: 'LOCKUP_CONTENT_TYPE_' + t } }));
      const reply = JSON.parse(JSON.stringify({ responseContext: {}, contents: { sectionListRenderer: { contents: [
        { shelfRenderer: { content: { horizontalListRenderer: { items } } } }] } } }));
      return [sentQuery].concat(reply.contents.sectionListRenderer.contents[0].shelfRenderer.content.horizontalListRenderer.items
        .map((i) => i.lockupViewModel.contentType.slice(20))).join(' ');
    }, query);
    assert.equal(await podcastTypes('science podcast'), 'science podcast PODCAST VIDEO');
    assert.equal(await podcastTypes('подкасты'), 'подкасты PODCAST VIDEO');
    assert.equal(await podcastTypes('science'), 'science song PODCAST');

    await page.evaluate(() => { location.hash = '#/browse?c=FElibrary'; });
    assert.equal((await read())[0].shelfRenderer.content.horizontalListRenderer.items.length, 5, 'other pages only lose Shorts');
  } finally {
    await browser.close();
  }
});

test('removes Shorts everywhere and suggestions under a playing video', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: 'tv page' }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/browse?c=FEtopics_music');
    const read = (reply) => page.evaluate((r) => JSON.parse(r), JSON.stringify({ responseContext: {}, ...reply }));
    const shelf = (items, type) => ({ shelfRenderer: { tvhtml5ShelfRendererType: type, content: { horizontalListRenderer: { items } } } });
    const tile = (id, playlistId) => ({ tileRenderer: { onSelectCommand: { watchEndpoint: { videoId: id, playlistId } } } });
    const short = { tileRenderer: { onSelectCommand: { reelWatchEndpoint: {} } } };
    const other = { somethingElse: {} };

    const browse = await read({ contents: { a: { contents: [
      shelf([tile('1'), short]), shelf([short]), shelf([tile('2')], 'TVHTML5_SHELF_RENDERER_TYPE_SHORTS'), shelf([]), other,
    ] } } });
    assert.deepEqual(browse.contents.a.contents, JSON.parse(JSON.stringify([shelf([tile('1', 'RDAMVM1')]), shelf([]), other])), 'a song on its own gets its radio');
    // A podcast doesn't, and a song that has a list keeps it.
    const episode = tile('5');
    episode.tileRenderer.onSelectCommand.watchEndpoint.watchEndpointMusicSupportedConfigs = { watchEndpointMusicConfig: { musicVideoType: 'MUSIC_VIDEO_TYPE_PODCAST_EPISODE' } };
    const lists = (await read({ contents: { a: { contents: [shelf([tile('6', 'PL6'), episode])] } } })).contents.a.contents[0]
      .shelfRenderer.content.horizontalListRenderer.items.map((one) => one.tileRenderer.onSelectCommand.watchEndpoint.playlistId);
    assert.deepEqual(lists, ['PL6', undefined]);
    // Nor does YouTube go on with something else after the last song.
    const after = await read({ currentVideoEndpoint: { watchEndpoint: { videoId: '1', playlistId: 'PL' } }, contents: { singleColumnWatchNextResults: {
      autoplay: { autoplay: { sets: [{ nextVideoRenderer: { autoplayEndpointRenderer: { endpoint: { watchEndpoint: { videoId: '7' } } } } }] } } } } });
    assert.equal(after.contents.singleColumnWatchNextResults.autoplay.autoplay.sets[0].nextVideoRenderer.autoplayEndpointRenderer.endpoint.watchEndpoint.playlistId, 'RDAMVM7');

    const watch = (playlistId) => ({
      currentVideoEndpoint: { watchEndpoint: { videoId: '1', playlistId } },
      contents: { singleColumnWatchNextResults: { autoplay: { keep: 1 }, pivot: { sectionListRenderer: {
        contents: [shelf([tile('2', 'PL'), tile('3')]), shelf([tile('4')])], continuations: [1],
      } } } },
    });
    const single = (await read(watch())).contents.singleColumnWatchNextResults;
    assert.deepEqual(single, { autoplay: { keep: 1 }, pivot: { sectionListRenderer: { contents: [] } } });
    const list = (await read(watch('PL'))).contents.singleColumnWatchNextResults.pivot.sectionListRenderer;
    assert.deepEqual(list.contents, JSON.parse(JSON.stringify([shelf([tile('2', 'PL')])])));
  } finally {
    await browser.close();
  }
});

test('Charts opens a page with the lists for the country and the world', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: 'tv page' }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv');
    const asked = (browseId, gl) => page.evaluate((b) => /"browseId":"([^"]*)"/.exec(JSON.stringify(b))[1],
      { context: { client: { gl } }, browseId });
    const open = (id) => page.evaluate((r) => JSON.parse(r).contents.tvBrowseRenderer.content.tvSurfaceContentRenderer.content,
      JSON.stringify({ responseContext: {}, contents: { tvBrowseRenderer: { content: { tvSurfaceContentRenderer: { content: { twoColumnRenderer: {
        rightColumn: { playlistVideoListRenderer: { playlistId: id } } } } } } } } }));
    const lists = async () => (await open(charts)).sectionListRenderer.contents.map((s) => s.shelfRenderer.content
      .horizontalListRenderer.items.map((i) => i.tileRenderer.onSelectCommand.browseEndpoint.browseId.slice(14)));
    const world = ['6puJdseH2Rt9sMvt9E2M4i', '6t3TXLGiiJdD-sZbrG3tG0'];

    assert.equal(await asked('FEmusic_my_library', 'XX'), 'FEmusic_liked_playlists');
    const charts = (await asked('FEmusic_my_charts', 'XX')).slice(2);
    assert.deepEqual(await lists(), [world], 'only worldwide if the country has no charts');
    await asked('FEmusic_my_charts', 'SE');
    assert.deepEqual(await lists(), [['7S_JFSuBHol2RH9WphaqzS', '7OJO4mu2uckgIkw825l8DS'], world]);
    assert.ok((await open('PLmine')).twoColumnRenderer, 'playlists keep their own page');

    const cover = async () => (await open(charts)).sectionListRenderer.contents[1].shelfRenderer.content
      .horizontalListRenderer.items[0].tileRenderer.header.tileHeaderRenderer.thumbnail.thumbnails[0].url;
    assert.match(await cover(), /^https:\/\/yt3\.googleusercontent\.com\/[\w-]{60,}=s288$/);
    await page.evaluate((r) => JSON.parse(r), JSON.stringify({ responseContext: {}, contents: { tvBrowseRenderer: { content: { tvSurfaceContentRenderer: { content: { twoColumnRenderer: {
      leftColumn: { entityMetadataRenderer: { title: {}, thumbnail: { thumbnails: [{ url: 'https://yt3.googleusercontent.com/new=s384' }] } } },
      rightColumn: { playlistVideoListRenderer: { playlistId: 'PL4fGSI1pDJn' + world[0] } } } } } } } } }));
    assert.equal(await cover(), 'https://yt3.googleusercontent.com/new=s288', 'opening a chart updates its cover');

    const songs = (list, ...ids) => ids.map((videoId) => ({ tileRenderer: {
      metadata: { tileMetadataRenderer: { title: { runs: [{ text: videoId }] } } },
      onSelectCommand: { watchEndpoint: { videoId, playlistId: list } },
    } }));
    const titles = (reply) => page.evaluate((r) => JSON.stringify(JSON.parse(r)).match(/"text":"[^"]*"/g).map((t) => t.slice(8, -1)),
      JSON.stringify({ responseContext: {}, ...reply }));
    const first = (list, ...ids) => ({ contents: { tvBrowseRenderer: { content: { tvSurfaceContentRenderer: { content: { twoColumnRenderer: {
      rightColumn: { playlistVideoListRenderer: { playlistId: list, contents: songs(list, ...ids) } } } } } } } } });
    const more = (list, ...ids) => ({ continuationContents: { playlistVideoListContinuation: { contents: songs(list, ...ids) } } });
    const top = 'PL4fGSI1pDJn' + world[0];
    assert.deepEqual(await titles(first(top, 'a', 'b')), ['1. a', '2. b']);
    assert.deepEqual(await titles(more(top, 'c')), ['3. c']);
    assert.deepEqual(await titles(more(top, 'c')), ['3. c'], 'the same part again keeps its numbers');
    assert.deepEqual(await titles(first(top, 'b')), ['1. b'], 'another chart starts over');
    assert.deepEqual(await titles(first(top, 'Wham! - Last Christmas (Official Video)', 'Sia - Snowman [Official Video]',
      'Song | Singer | Official Music Video', 'Name Official MV', 'Hello (Live)', '(Official Video)')),
    ['1. Wham! - Last Christmas', '2. Sia - Snowman', '3. Song', '4. Name', '5. Hello (Live)', '6. (Official Video)']);
    assert.deepEqual(await titles(first('PLmine', 'a')), ['a'], 'your own playlists are not numbered');
  } finally {
    await browser.close();
  }
});

test('the menu opens when the pointer reaches it and closes when it leaves', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    // A stand-in for YouTube's page: Left moves two steps to the menu, Right moves out.
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body style="margin:0;height:700px">
      <ytlr-guide-response style="position:absolute;width:100px;height:700px"></ytlr-guide-response><script>
      let at = 2; const keys = [];
      document.addEventListener('keydown', (e) => {
        keys.push(e.keyCode); at = Math.max(0, at + (e.keyCode === 37 ? -1 : 1));
        document.querySelector('ytlr-guide-response').className = at ? '' : 'zylon-focus';
      });</script>` }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/browse?c=FEtopics_music');
    const move = async (x) => { await page.mouse.move(x, 300); return page.evaluate(() => keys.splice(0)); };
    await page.evaluate(() => {
      for (let i = 0; i < 2; i++) document.dispatchEvent(new MouseEvent('mousemove', { clientX: 0, clientY: 0 }));
    });
    assert.deepEqual(await move(400), [], 'a pointer that never moved does not open it');
    assert.deepEqual(await move(50), [37, 37]);
    assert.deepEqual(await move(60), [], 'already open');
    assert.deepEqual(await move(400), [39]);
    await move(50);
    await page.mouse.click(50, 300);
    await page.evaluate(() => { at = 1; document.querySelector('ytlr-guide-response').className = ''; });
    assert.deepEqual(await move(70), [], 'stays closed after choosing something');
    await page.evaluate(() => { location.hash = '#/watch?v=x'; });
    await move(400);
    assert.deepEqual(await move(50), [], 'not while a video plays');
  } finally {
    await browser.close();
  }
});

test('a radio is only made with autoplay on, which the player has a button for', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: 'tv page' }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/browse?c=FEtopics_music');
    const look = (kept) => page.evaluate((data) => {
      const key = 'yt.leanback.default::AUTONAV_FOR_LIVING_ROOM';
      localStorage.removeItem(key);
      const end = (id) => ({ watchEndpoint: { videoId: id } });
      const answer = (list) => JSON.parse(JSON.stringify({
        responseContext: { serviceTrackingParams: [{ params: [{ key: 'logged_in', value: '1' }] }] },
        currentVideoEndpoint: { watchEndpoint: { videoId: 'a', playlistId: list } }, playerOverlays: { playerOverlayRenderer: { isAutoplayEnabled: true } },
        transportControls: { transportControlsRenderer: { promotedActions: [] } },
        contents: { singleColumnWatchNextResults: { autoplay: { autoplay: { sets: [{ mode: 'NORMAL',
          autoplayVideoRenderer: { [list === 'PL' ? 'autonavEndpointRenderer' : 'autoplayEndpointRenderer']: { endpoint: end('b') } },
          nextVideoRenderer: { autoplayEndpointRenderer: { endpoint: end('b') } } }] } } } } }));
      const opened = JSON.parse(JSON.stringify({ responseContext: {}, contents: { a: [{ tileRenderer: { onSelectCommand: end('s') } }] } }))
        .contents.a[0].tileRenderer.onSelectCommand.watchEndpoint;
      const alone = answer(undefined);
      const radio = answer('RDAMVMa');
      const album = answer('PL');
      // Only now, as it can be changed after the page was there.
      if (data) localStorage.setItem(key, JSON.stringify({ data }));
      const set = (reply) => reply.contents.singleColumnWatchNextResults.autoplay.autoplay.sets[0];
      const button = alone.transportControls.transportControlsRenderer.engagementActions.find((one) => one.type === 'AUTOPLAY');
      const change = button.button.buttonRenderer.command.setClientSettingEndpoint.settingDatas[0];
      return [opened.playlistId || null, !!set(alone).autoplayVideoRenderer, !!set(radio).autoplayVideoRenderer, !!set(radio).nextVideoRenderer,
        set(album).autoplayVideoRenderer.autonavEndpointRenderer.endpoint.watchEndpoint.playlistId || null, change.clientSettingEnum.item, change.boolValue];
    }, kept);
    const on = ['RDAMVMs', true, true, true, 'RDAMVMb', 'AUTONAV_FOR_LIVING_ROOM', false];
    const off = [null, false, false, true, null, 'AUTONAV_FOR_LIVING_ROOM', true];
    assert.deepEqual(await look(null), on, "on until it's turned off, as for YouTube");
    assert.deepEqual(await look({ me: false }), off);
    assert.deepEqual(await look({ me: true }), on);
  } finally {
    await browser.close();
  }
});

test('names follow the TV language, with English as the fallback', async () => {
  const browser = await chromium.launch();
  const menuName = async (locale) => {
    const page = await browser.newPage({ locale });
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: 'tv page' }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv');
    const name = await page.evaluate((j) => JSON.parse(j).items[0].guideSectionRenderer.items.slice(0, 2)
      .map((i) => i.guideEntryRenderer.formattedTitle.simpleText).join(' '),
      JSON.stringify({ topbar: {}, items: [{ guideSectionRenderer: { items: [{ guideEntryRenderer: {
        navigationEndpoint: { browseEndpoint: { browseId: 'FEtopics_music' } }, formattedTitle: { simpleText: 'Musikk' } } }] } }] }));
    await page.close();
    return name;
  };
  try {
    const expected = { 'nb-NO': 'Startside Bibliotek', nn: 'Startside Bibliotek', 'de-AT': 'Startseite Mediathek',
      'fr-CA': 'Accueil Bibliothèque', 'zh-TW': '首頁 媒體庫', 'ja-JP': 'ホーム ライブラリ', 'is-IS': 'Home Library' };
    for (const locale of Object.keys(expected)) assert.equal(await menuName(locale), expected[locale], locale);

    const page = await browser.newPage({ locale: 'nb-NO' });
    await page.route(/^https:/, (r) => r.abort());
    await page.goto('file://' + path.join(__dirname, '../app/index.html'));
    assert.equal(await page.textContent('#retry'), 'Prøv igjen');
    await page.close();

    // Every language has every text.
    const fs = require('fs');
    const count = (file, parts) => {
      const lines = fs.readFileSync(path.join(__dirname, '../app', file), 'utf8').match(/^    (['\w-]+): ['"][^\n]*\|[^\n]*$/gm);
      lines.forEach((l) => assert.equal(l.split('|').length, parts, l));
      return lines.map((l) => l.trim().split(':')[0]);
    };
    assert.deepEqual(count('webOSUserScripts/userScript.js', 25), count('text.js', 3));
  } finally {
    await browser.close();
  }
});

test('Liquid Glass is off until it is turned on in Settings', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body><div id="container" class="zylon-focus">
      <i style="display:block;width:300px;height:300px;background-image:url(https://i.ytimg.com/1.svg)"></i>
      <i style="display:block;width:300px;height:300px;background-image:url(https://i.ytimg.com/2.svg)"></i></div>
      <div><h2>Liquid Glass</h2><div><ytlr-compact-link-renderer>Off</ytlr-compact-link-renderer>
      <ytlr-compact-link-renderer>Player only</ytlr-compact-link-renderer><ytlr-compact-link-renderer>Everywhere</ytlr-compact-link-renderer></div></div>` }));
    await page.route(/ytimg/, (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>' }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv');
    const shows = (n) => page.waitForFunction((i) => {
      return !!document.querySelector('#cover-background') &&
        document.querySelector('#cover-background').getAttribute('data-from').includes(`/${i}.svg`);
    }, n, { timeout: 5000 });
    const state = () => page.evaluate(() => {
      const reply = { responseContext: {}, items: [{ settingCategoryCollectionRenderer: { items: [{ other: 1 }] } }] };
      const items = JSON.parse(JSON.stringify(reply)).items[0].settingCategoryCollectionRenderer.items;
      const button = items[0].settingSingleOptionMenuRenderer.button.buttonRenderer;
      const list = button.command.openPopupAction.popup.overlaySectionRenderer.overlay.overlayTwoPanelRenderer.actionPanel
        .overlayPanelRenderer.content.overlayPanelItemListRenderer;
      return [items.length, button.text.simpleText, list.selectedIndex,
        !!document.getElementById('cover-background') && getComputedStyle(document.getElementById('cover-background')).display === 'block'];
    });
    const press = (at) => page.evaluate((i) => {
      document.querySelectorAll('ytlr-compact-link-renderer').forEach((b, n) => { b.className = n === i ? 'zylon-focus' : ''; });
      const event = new Event('keydown', { bubbles: true });
      event.keyCode = 13;
      document.body.dispatchEvent(event);
    }, at);
    const off = [3, 'Liquid Glass: Off', 0, false];
    const on = [3, 'Liquid Glass: Everywhere', 2, true];
    assert.deepEqual(await state(), off);
    await press(1);
    const glass = () => page.evaluate(() => document.documentElement.classList.contains('liquid-glass'));
    assert.deepEqual(await state(), [3, 'Liquid Glass: Player only', 1, false]);
    assert.equal(await glass(), false, 'not outside the player');
    await page.evaluate(() => { document.body.className = 'WEB_PAGE_TYPE_WATCH'; });
    assert.equal(await glass(), true, 'in the player');
    await page.evaluate(() => { document.body.className = ''; });
    assert.equal(await glass(), false);
    await press(2);
    await shows(1);
    assert.deepEqual(await state(), on);
    await page.evaluate(() => { document.querySelectorAll('i')[1].className = 'zylon-focus'; document.querySelectorAll('i')[1].innerHTML = '<b style="display:block;width:200px;height:200px;background-image:url(https://i.ytimg.com/2.svg)"></b>'; });
    await shows(2);
    await page.reload();
    await shows(1);
    assert.deepEqual(await state(), on, 'remembered');
    await page.evaluate(() => { document.body.className = 'WEB_PAGE_TYPE_WATCH'; });
    assert.equal((await state())[3], false, 'nothing covers the video');
    await page.evaluate(() => {
      window.location.hash = '#/watch?list=x';
      document.body.insertAdjacentHTML('beforeend', '<ytlr-watch-default><ytlr-audio-player-overlay style="display:block;height:9px"></ytlr-audio-player-overlay></ytlr-watch-default>');
    });
    await page.waitForFunction(() => document.documentElement.classList.contains('is-lit'), null, { timeout: 3000 });
    assert.equal((await state())[3], true, 'the player without video has the colours');
    await page.evaluate(() => document.querySelector('ytlr-audio-player-overlay').remove());
    assert.equal((await state())[3], false, 'and they are gone as soon as there is a video');
    const player = await page.evaluate(() => {
      const box = document.createElement('div');
      const add = (parent, name) => parent.appendChild(document.createElement(name));
      document.body.appendChild(box);
      const text = add(add(add(box, 'ytlr-pivot'), 'ytlr-tile-metadata-renderer'), 'yt-formatted-string');
      text.style.backgroundColor = '#000';
      const button = add(box, 'yt-button-container');
      const colours = [text, button].map((e) => getComputedStyle(e).backgroundColor);
      button.className = 'zylon-focus';
      colours.push(getComputedStyle(button).backgroundColor);
      box.remove();
      return colours;
    });
    assert.deepEqual(player, ['rgba(0, 0, 0, 0)', 'rgba(24, 24, 30, 0.5)', 'rgba(255, 255, 255, 0.94)'],
      'no boxes behind text, and buttons that show on a white video');
    const search = await page.evaluate(() => {
      const box = document.body.appendChild(document.createElement('ytlr-text-box'));
      box.className = 'zylon-focus';
      const text = box.appendChild(document.createElement('span'));
      text.style.color = '#0f0f0f';
      const seen = [getComputedStyle(text).color, /rgb\(241, 241, 241\) 0px 0px 0px/.test(getComputedStyle(box).boxShadow)];
      box.remove();
      return seen;
    });
    assert.deepEqual(search, ['rgb(255, 255, 255)', true], 'the search box gets an outline and keeps white text');
    await page.evaluate(() => { document.body.className = ''; });
    await page.click('ytlr-compact-link-renderer >> nth=0');
    assert.deepEqual(await state(), off);

    const asked = (loggedIn) => page.evaluate((value) => {
      JSON.parse(JSON.stringify({ responseContext: { params: [{ key: 'logged_in', value }] } }));
      return JSON.parse(JSON.stringify({ context: { client: {} }, browseId: 'FEmusic_my_library' })).browseId;
    }, loggedIn);
    assert.equal(await asked('0'), 'FEtopics');
    assert.equal(await asked('1'), 'FEmusic_liked_playlists');
  } finally {
    await browser.close();
  }
});

test('choosing On for one setting leaves the other settings with an On alone', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: '<body><div id="panel"></div>' }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv');
    const settings = () => page.evaluate(() => ['liquidGlass', 'loadTimes'].map((name) => localStorage.getItem(name)));
    const choose = (title, at) => page.evaluate(([name, i]) => {
      document.getElementById('panel').innerHTML = `<h2>${name}</h2><div><ytlr-compact-link-renderer>Off</ytlr-compact-link-renderer>
        <ytlr-compact-link-renderer>On</ytlr-compact-link-renderer></div>`;
      document.querySelectorAll('ytlr-compact-link-renderer')[i].className = 'zylon-focus';
      const event = new Event('keydown', { bubbles: true });
      event.keyCode = 13;
      document.body.dispatchEvent(event);
    }, [title, at]);
    assert.deepEqual(await settings(), ['0', null]);
    await choose('Load times', 1);
    assert.deepEqual(await settings(), ['0', '1']);
    await choose('Load times', 0);
    assert.deepEqual(await settings(), ['0', '0']);
    await choose('Something else', 1);
    assert.deepEqual(await settings(), ['0', '0'], "YouTube's own settings aren't ours");
  } finally {
    await browser.close();
  }
});

test('search adds rows of artists, albums, playlists and podcasts', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ locale: 'nb-NO' });
    const view = (type, name, by) => ({ lockupViewModel: { contentType: 'LOCKUP_CONTENT_TYPE_' + type, contentId: name,
      metadata: { lockupMetadataViewModel: { title: { content: name },
        metadata: { contentMetadataViewModel: { metadataRows: [{ metadataParts: [{ text: { content: by } }] }] } } } } } });
    const answers = {
      EgIQAg: [view('CHANNEL', 'ABBA', '@abba'), view('CHANNEL', 'ABBA – emne', '9 abonnenter'),
        view('CHANNEL', 'ABBA cooking', '@cook'), view('CHANNEL', 'Agnetha – emne', '')],
      album: [view('PLAYLIST', 'Arrival (Full Album)', 'x'), view('PLAYLIST', 'Voulez-Vous', 'ABBA'), view('PLAYLIST', 'Party', 'y')],
      podcast: [view('PLAYLIST', 'Talks', 'q'), view('PODCAST', 'Abba Calling', 'q')],
      music: [view('PLAYLIST', 'Party', 'y'), view('PLAYLIST', 'Arrival (Full Album)', 'x')],
      song: [view('MUSIC', 'Waterloo', 'ABBA'), view('PODCAST', 'Abba Calling', 'q'), view('PLAYLIST', 'Mixed in', 'z')],
    };
    const asked = [];
    let broken = false;
    await page.route(/^https:/, async (r) => {
      const body = r.request().postDataJSON();
      if (!body) return r.fulfill({ contentType: 'text/html', body: 'tv page' });
      asked.push([body.query, r.request().headers().authorization]);
      if (broken && body.params) return r.fulfill({ status: 500, body: 'no' });
      // The extra rows arrive after the results.
      if (body.params) await new Promise((f) => setTimeout(f, 300));
      const items = body.params === 'EgIQAg==' ? answers.EgIQAg : answers[body.query.split(' ').pop()];
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ responseContext: {}, contents: { sectionListRenderer: {
        contents: [{ shelfRenderer: { headerRenderer: {}, content: { horizontalListRenderer: { items } } } }] } } }) });
    });
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/search?q=abba');
    const search = (query) => page.evaluate((q) => new Promise((resolve) => {
      const request = new XMLHttpRequest();
      request.open('POST', '/youtubei/v1/search?t=1');
      request.setRequestHeader('Authorization', 'test');
      request.onload = () => resolve(JSON.parse(request.responseText).contents.sectionListRenderer.contents.map((s) => {
        const heading = s.shelfRenderer.headerRenderer.shelfHeaderRenderer;
        return (heading ? heading.avatarLockup.avatarLockupRenderer.title.simpleText : '?') + ': ' +
          s.shelfRenderer.content.horizontalListRenderer.items.map((i) => i.lockupViewModel.metadata.lockupMetadataViewModel.title.content).join(', ');
      }));
      request.send(JSON.stringify({ context: { client: {} }, query: q }));
    }), query);
    assert.deepEqual(await search('abba'), ['Sanger: Waterloo', 'Artister: ABBA, Agnetha',
      'Album: Arrival (Full Album), Voulez-Vous', 'Spillelister: Party', 'Podcaster: Abba Calling']);
    assert.deepEqual(asked.map((a) => a.join('|')).sort(), ['abba album|test', 'abba music|test', 'abba podcast|test', 'abba song|test', 'abba|test']);
    answers.spilleliste = answers.song;
    assert.equal((await search('abba spilleliste'))[0], 'Spillelister: Party');
    assert.deepEqual(await search('abba podcast'), ['Podcaster: Abba Calling', '?: Talks']);
    broken = true;
    assert.deepEqual(await search('waterloo'), ['?: Waterloo, Abba Calling, Mixed in'], 'the results come without the rows');
  } finally {
    await browser.close();
  }
});

test('the queue is a list when only the audio plays', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const song = (id) => ({ tileRenderer: { metadata: { tileMetadataRenderer: { title: { simpleText: 'Song ' + id },
      lines: [{ lineRenderer: { items: [{ lineItemRenderer: { text: { simpleText: 'Artist' } } }] } }] } },
    onSelectCommand: { watchEndpoint: { videoId: id, playlistId: 'PL1' } } } });
    // YouTube Music's queues have songs together with their video.
    const typed = (id, type) => {
      const it = song(id);
      it.tileRenderer.onSelectCommand.watchEndpoint.watchEndpointMusicSupportedConfigs = { watchEndpointMusicConfig: { musicVideoType: type } };
      return it;
    };
    const wrapped = (id) => ({ playlistPanelVideoWrapperRenderer: { primaryRenderer: typed(id + '-video', 'MUSIC_VIDEO_TYPE_OMV'),
      counterpart: [{ counterpartRenderer: typed(id, 'MUSIC_VIDEO_TYPE_ATV') }] } });
    const lockup = (id) => ({ lockupViewModel: { contentId: id, metadata: { lockupMetadataViewModel: { title: { content: 'Song ' + id } } },
      rendererContext: { commandContext: { onTap: { innertubeCommand: { watchEndpoint: { videoId: id, playlistId: 'PL1' } } } } } } });
    // A stand-in for YouTube's player: Left and Right move the focus in its row.
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body>
      <ytlr-watch-default class="zylon-focus"><ytlr-audio-player-overlay style="display:block;height:9px"><div>cover</div></ytlr-audio-player-overlay>
      <ytlr-progress-bar></ytlr-progress-bar><ytlr-pivot><ytlr-horizontal-list-renderer></ytlr-horizontal-list-renderer></ytlr-pivot></ytlr-watch-default><script>
      let at = -1; const bar = document.querySelector('ytlr-progress-bar'); const pivot = document.querySelector('ytlr-pivot');
      const move = (to) => { at = to; pivot.className = at < 0 ? '' : 'zylon-focus';
        pivot.firstElementChild.innerHTML = at < 0 ? '' : '<ytlr-playlist-panel-video-wrapper-renderer class="zylon-focus x-item-' + at +
          ' y"><ytlr-tile-renderer class="zylon-focus"></ytlr-tile-renderer></ytlr-playlist-panel-video-wrapper-renderer>'; };
      document.addEventListener('keydown', (e) => { if (e.keyCode === 40 && at < 0) move(1); else if (e.keyCode === 38) { bar.className = at < 0 ? 'zylon-focus' : ''; move(-1); }
        else if (e.keyCode === 39) move(at + 1); else if (e.keyCode === 37) move(at - 1); });</script>` }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/watch?v=a&list=PL1');
    await page.evaluate((r) => JSON.parse(r), JSON.stringify({ responseContext: {}, currentVideoEndpoint: { watchEndpoint: { playlistId: 'PL1' } },
      contents: { singleColumnWatchNextResults: { pivot: { sectionListRenderer: { contents: [
        { shelfRenderer: { content: { horizontalListRenderer: { items: [wrapped('a'), song('b'), lockup('c')] } } } }] } } } } }));
    await page.evaluate((r) => JSON.parse(r), JSON.stringify({ responseContext: {}, continuationContents: { horizontalListContinuation: { items: [wrapped('d')] } } }));
    const press = async (key) => {
      await page.keyboard.press(key);
      await page.waitForTimeout(80);
      return page.evaluate(() => (document.querySelector('#queue .chosen b') || {}).textContent);
    };
    await page.waitForSelector('.has-queue #queue');
    assert.deepEqual(await page.$$eval('#queue b', (all) => all.map((b) => b.textContent)), ['Song a', 'Song b', 'Song c', 'Song d']);
    assert.equal(await page.textContent('#queue .playing b'), 'Song a');
    assert.equal(await press('ArrowDown'), 'Song b');
    assert.equal(await press('ArrowDown'), 'Song c');
    assert.equal(await press('ArrowRight'), 'Song c');
    assert.equal(await press('ArrowDown'), 'Song d');
    assert.equal(await press('ArrowDown'), 'Song d', 'stops at the last song');
    for (const name of ['Song c', 'Song b', 'Song a', undefined]) assert.equal(await press('ArrowUp'), name);
    assert.equal(await press('ArrowUp'), undefined, 'the progress bar');
    assert.equal(await press('ArrowUp'), 'Song b', 'the list is above the progress bar too');
    assert.equal(await press('ArrowLeft'), undefined, 'back to the buttons');
    await press('ArrowDown');
    assert.equal(await press('Escape'), undefined, 'Back goes to the buttons too');
    assert.ok(await page.evaluate(() => new Promise((seen) => {
      document.querySelector('ytlr-watch-default').addEventListener('mousemove', () => seen(true), true);
    })), 'keeps YouTube from hiding the buttons');
    // YouTube's progress bar stands still while the list has the focus.
    await press('ArrowDown');
    await page.evaluate(() => {
      document.querySelector('ytlr-progress-bar').innerHTML = '<div><div></div><div style="width: 0rem"></div></div><div><span>0:00</span><span>0:00</span></div>';
      const player = document.body.appendChild(document.createElement('div'));
      player.id = 'ytlr-player__player-container-player';
      Object.assign(player, { getPlayerState: () => 1, getCurrentTime: () => 65.4, getDuration: () => 130.8, getVideoData: () => ({ video_id: 'a' }) });
    });
    await page.waitForFunction(() => document.querySelector('ytlr-progress-bar').textContent === '1:052:10', null, { timeout: 2000 });
    assert.equal(await page.evaluate(() => document.querySelector('ytlr-progress-bar [style]').style.width), '36rem');
    // With animations, YouTube's bar is stretched instead.
    await page.evaluate(() => {
      const line = document.querySelector('ytlr-progress-bar [style]');
      line.style.cssText = 'transform: translateX(0rem) scaleX(0)';
    });
    await page.waitForFunction(() => /scaleX\(0\.50*\)/.test(document.querySelector('ytlr-progress-bar [style]').style.transform), null, { timeout: 2000 });
    await press('ArrowLeft');
    // However long OK is down, YouTube hears one short press. A long one opens its menu.
    await press('ArrowDown');
    await page.evaluate(() => {
      window.heard = [];
      ['keydown', 'keyup'].forEach((type) => document.addEventListener(type, (e) => { if (e.keyCode === 13) window.heard.push(type); }));
    });
    await page.keyboard.down('Enter');
    await page.waitForTimeout(300);
    assert.deepEqual(await page.evaluate(() => window.heard), ['keydown', 'keyup']);
    for (let i = 0; i < 3; i++) await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await page.waitForTimeout(80);
    assert.deepEqual(await page.evaluate(() => window.heard), ['keydown', 'keyup']);
    // YouTube would turn the click into OK for the song that has the focus.
    await page.evaluate(() => { window.clicks = 0; document.addEventListener('mousedown', () => window.clicks++, true); });
    await page.click('#queue b >> text=Song c');
    assert.equal(await page.evaluate(() => window.clicks), 0);
    assert.match(page.url(), /v=c&list=PL1$/);
    // An album has numbers instead of covers.
    await page.evaluate((r) => JSON.parse(r), JSON.stringify({ responseContext: {}, currentVideoEndpoint: { watchEndpoint: { playlistId: 'OLAK5uy_x' } },
      contents: { singleColumnWatchNextResults: { playlist: { playlist: { title: 'The album' } }, pivot: { sectionListRenderer: { contents: [
        { shelfRenderer: { content: { horizontalListRenderer: { items: [song('a'), song('b')] } } } }] } } } } }).replace(/PL1/g, 'OLAK5uy_x'));
    await page.waitForSelector('.has-album #queue');
    assert.equal(await page.innerText('#album'), 'The album');
    assert.deepEqual(await page.$$eval('#queue i', (all) => all.map((i) => [i.textContent, i.style.backgroundImage])), [['1', ''], ['2', '']]);
    // The page you open an album from has its songs, so they're there before YouTube's reply.
    await page.evaluate((r) => { JSON.parse(r); location.hash = '#/watch?v=y1&list=OLAK5uy_y'; }, JSON.stringify({ responseContext: {},
      contents: { list: [song('y1'), song('y2')] } }).replace(/PL1/g, 'OLAK5uy_y'));
    await page.waitForFunction(() => [...document.querySelectorAll('#queue b')].map((b) => b.textContent).join() === 'Song y1,Song y2', null, { timeout: 1000 });
    assert.equal(await page.innerText('#album'), '', 'not the name of the album before');
    await page.evaluate(() => { document.querySelector('ytlr-audio-player-overlay').style.display = 'none'; });
    await page.waitForSelector('.has-queue', { state: 'detached' });
  } finally {
    await browser.close();
  }
});

test('the player keeps the version you chose, gets the other ready, and has Shuffle and Repeat', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body>
      <div id="ytlr-player__player-container-player"></div><script>
      window.playing = ''; window.ready = [];
      Object.assign(document.getElementById('ytlr-player__player-container-player'), { getPlayerState: () => 1, getCurrentTime: () => 9,
        getVideoData: () => ({ video_id: playing }), preloadVideoByPlayerVars: (v) => ready.push(v.video_id) });</script>` }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/watch');
    // Opens a song the way YouTube does, and returns the commands it would run.
    const open = (id) => page.evaluate((video) => {
      const song = (videoId, type) => ({ tileRenderer: { metadata: { tileMetadataRenderer: { title: { simpleText: videoId } } },
        onSelectCommand: { watchEndpoint: { videoId, playlistId: 'PL1',
          watchEndpointMusicSupportedConfigs: { watchEndpointMusicConfig: { musicVideoType: 'MUSIC_VIDEO_TYPE_' + type } } } } } });
      const wrapped = (name) => ({ playlistPanelVideoWrapperRenderer: { primaryRenderer: song(name + '-video', 'OMV'),
        counterpart: [{ counterpartRenderer: song(name, 'ATV') }] } });
      const states = ['NONE', 'ALL', 'ONE'].map((state) => ({ playlistLoopButtonStateRenderer: { state: 'PLAYLIST_LOOP_STATE_' + state,
        button: { buttonRenderer: { text: { simpleText: 'Repeat' }, icon: { iconType: 'LOOP' }, command: { after: state } } } } }));
      const reply = JSON.parse(JSON.stringify({ responseContext: {}, currentVideoEndpoint: { watchEndpoint: { videoId: video, playlistId: 'PL1' } },
        transportControls: { transportControlsRenderer: { promotedActions: [{ type: 'OLD' }] } },
        contents: { singleColumnWatchNextResults: { pivot: { sectionListRenderer: { contents: [{ shelfRenderer: {
          headerRenderer: { shelfHeaderRenderer: { buttons: [
            { buttonRenderer: { text: { simpleText: 'Shuffle' }, icon: { iconType: 'SHUFFLE' }, navigationEndpoint: { mix: 1 } } },
            { playlistLoopButtonRenderer: { states, currentState: 'PLAYLIST_LOOP_STATE_NONE', playlistLoopStateEntityKey: 'k' } }] } },
          content: { horizontalListRenderer: { items: [wrapped('a'), wrapped('b'), song('c', 'ATV')] } } } }] } } } } }));
      window.reply = reply;
      const run = (reply.onUiReady || { commandExecutorCommand: { commands: [] } }).commandExecutorCommand.commands;
      const next = run.map((c) => c.watchEndpoint && c.watchEndpoint.videoId).filter(Boolean)[0];
      window.playing = next || video;
      window.location.hash = '#/watch?v=' + window.playing;
      return [run.map((c) => c.signalAction && c.signalAction.signal).filter(Boolean).pop(), next];
    }, id);
    assert.deepEqual(await open('a'), [undefined, undefined], 'nothing chosen yet');
    await page.waitForFunction(() => window.ready.join() === 'a-video', null, { timeout: 4000 });
    assert.deepEqual(await open('a-video'), ['VIDEO_MODE', undefined], 'chose the video');
    assert.deepEqual(await open('b'), ['VIDEO_MODE', undefined], 'a song that has started is never replaced');
    assert.deepEqual(await open('c'), [undefined, undefined]);
    assert.deepEqual(await open('b-video'), ['VIDEO_MODE', undefined]);
    assert.deepEqual(await open('c'), [undefined, undefined], 'a song without a video plays as it is');
    await page.reload();
    assert.deepEqual(await open('b'), ['VIDEO_MODE', undefined], 'remembered after a restart');
    assert.deepEqual(await open('a-video'), ['VIDEO_MODE', undefined]);
    assert.deepEqual(await open('a'), ['AUDIO_MODE', undefined], 'chose the song again');
    assert.deepEqual(await open('b-video'), ['AUDIO_MODE', undefined], 'gets a cover instead of being replaced');
    const starts = (body) => page.evaluate((request) => JSON.stringify(request), { context: { client: {} }, playlistId: 'PL1', ...body })
      .then(() => open('a-video')).then(() => page.evaluate(() => window.reply.currentVideoEndpoint.watchEndpoint.videoId));
    assert.equal(await starts({ source: 'POLL_PLAYLIST_FRESHNESS_SOURCE_WATCH_NEXT' }), 'a-video', 'a check for changes opens nothing');
    assert.equal(await starts({}), 'a', 'an opened list starts with the version you chose');

    const controls = await page.evaluate(() => {
      const all = window.reply.transportControls.transportControlsRenderer;
      return [all.promotedActions.map((b) => b.type), all.engagementActions.map((b) => b.type),
        window.reply.contents.singleColumnWatchNextResults.pivot.sectionListRenderer.contents[0].shelfRenderer.headerRenderer.shelfHeaderRenderer.buttons.length];
    });
    assert.deepEqual(controls, [['OLD', 'SHUFFLE'], ['REPEAT', 'LIST', 'AUTOPLAY'], 0]);
    const repeat = () => page.evaluate(() => {
      if (!document.querySelector('ytlr-player-actions-container')) {
        const box = document.body.appendChild(document.createElement('ytlr-player-actions-container'));
        box.style.display = 'block';
        box.innerHTML = '<div><div><b idomkey="item-0" class="zylon-focus"><yt-button-container aria-label="Repeat">x</yt-button-container></b></div></div>';
      }
      return new Promise((done) => setTimeout(() => {
        const event = new Event('keydown', { bubbles: true });
        event.keyCode = 13;
        document.body.dispatchEvent(event);
        const ran = window.reply.transportControls.transportControlsRenderer.engagementActions[0].button.buttonRenderer.command.commandExecutorCommand.commands[0].after;
        setTimeout(() => done([ran, document.querySelector('[data-moved=repeat]').getAttribute('data-on')]), 50);
      }, 400));
    });
    assert.deepEqual(await repeat(), ['NONE', 'yes']);
    assert.deepEqual(await repeat(), ['ALL', 'one']);
    assert.deepEqual(await repeat(), ['ONE', '']);
  } finally {
    await browser.close();
  }
});

test('a radio gets Shuffle and Repeat too, which YouTube leaves out', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body>
      <ytlr-player-actions-container style="display:block"><div><div><b idomkey="item-0" class="zylon-focus">
      <yt-button-container aria-label="Shuffle">x</yt-button-container></b></div></div></ytlr-player-actions-container>` }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/watch?v=a&list=RD1');
    const result = await page.evaluate(async () => {
      // What YouTube tells the player: a song, without a video.
      JSON.parse(JSON.stringify({ responseContext: {}, videoDetails: { videoId: 'a', musicVideoType: 'MUSIC_VIDEO_TYPE_ATV' } }));
      const wait = (ms) => new Promise((done) => setTimeout(done, ms));
      const song = (videoId) => ({ tileRenderer: { metadata: { tileMetadataRenderer: { title: { simpleText: videoId } } },
        onSelectCommand: { watchEndpoint: { videoId, playlistId: 'RD1' } } } });
      const to = (videoId) => ({ autoplayEndpointRenderer: { endpoint: { watchEndpoint: { videoId } } } });
      const state = (name) => ({ playlistLoopButtonStateRenderer: { state: 'PLAYLIST_LOOP_STATE_' + name,
        button: { buttonRenderer: { text: { simpleText: 'Repeat' }, icon: { iconType: 'LOOP' }, command: { after: name } } } } });
      const text = JSON.stringify({ responseContext: {}, currentVideoEndpoint: { watchEndpoint: { videoId: 'a', playlistId: 'RD1' } },
        transportControls: { transportControlsRenderer: { promotedActions: [], settingActions: [{ type: 'OTHER' },
          { type: 'LOOP', button: { playlistLoopButtonRenderer: { states: [state('NONE'), state('ONE')], playlistLoopStateEntityKey: 'k' } } }] } },
        contents: { singleColumnWatchNextResults: {
          autoplay: { autoplay: { sets: [{ mode: 'NORMAL', autoplayVideoRenderer: to('b'), nextVideoRenderer: to('b') }] } },
          pivot: { sectionListRenderer: { contents: [{ shelfRenderer: { headerRenderer: { shelfHeaderRenderer: {} },
            content: { horizontalListRenderer: { items: ['a', 'b', 'c', 'd'].map(song) } } } }] } } } } });
      const reply = JSON.parse(text);
      const controls = reply.transportControls.transportControlsRenderer;
      const set = reply.contents.singleColumnWatchNextResults.autoplay.autoplay.sets[0];
      const id = (name) => set[name] && set[name].autoplayEndpointRenderer.endpoint.watchEndpoint.videoId;
      const types = [controls.promotedActions, controls.engagementActions, controls.settingActions].map((all) => all.map((b) => b.type).join());
      const off = id('nextVideoRenderer');
      await wait(600);
      const event = new Event('keydown', { bubbles: true });
      event.keyCode = 13;
      document.body.dispatchEvent(event);
      // Plays through all four, going where Shuffle says each time.
      const played = ['a'];
      const same = [];
      for (let i = 0; i < 3; i++) {
        same.push(id('nextVideoRenderer') === id('autoplayVideoRenderer'));
        played.push(id('nextVideoRenderer'));
        window.location.hash = '#/watch?v=' + played[played.length - 1] + '&list=RD1';
      }
      await wait(600);
      return { types, off, played: played.slice().sort().join(''), same, back: id('previousVideoRenderer') === played[2],
        stored: JSON.parse(JSON.stringify(set)).nextVideoRenderer.autoplayEndpointRenderer.endpoint.watchEndpoint.videoId,
        on: document.querySelector('[data-button=shuffle]').getAttribute('data-on') };
    });
    assert.deepEqual(result, { types: ['SHUFFLE', 'REPEAT,LIST,AUTOPLAY', 'OTHER'], off: 'b', played: 'abcd', same: [true, true, true], back: true, stored: 'b', on: 'yes' });
  } finally {
    await browser.close();
  }
});

test('a music video keeps playing when you turn video off, and only its cover comes and goes', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body>
      <ytlr-audio-player-overlay style="height:9px"></ytlr-audio-player-overlay><div id="ytlr-player__player-container-player"></div><script>
      window.preloaded = 0; Object.assign(document.getElementById('ytlr-player__player-container-player'), { getPlayerState: () => 1, getCurrentTime: () => 9,
        getDuration: () => 99, getVideoData: () => ({ video_id: 'a-video' }), preloadVideoByPlayerVars: () => { preloaded++; } });
      const show = (on) => { document.querySelector('ytlr-audio-player-overlay').style.display = on ? 'block' : 'none'; }; show(false);</script>` }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/watch?v=a-video&list=PL1');
    const open = (video, list) => page.evaluate(([videoId, playlistId]) => {
      const song = (id, type) => ({ tileRenderer: { metadata: { tileMetadataRenderer: { title: { simpleText: id } } },
        onSelectCommand: { watchEndpoint: { videoId: id, playlistId,
          watchEndpointMusicSupportedConfigs: { watchEndpointMusicConfig: { musicVideoType: 'MUSIC_VIDEO_TYPE_' + type } } } } } });
      const wrapped = (name) => ({ playlistPanelVideoWrapperRenderer: { primaryRenderer: song(name, 'ATV'),
        counterpart: [{ counterpartRenderer: song(name + '-video', 'OMV') }] } });
      const other = /-video/.test(videoId) ? videoId.slice(0, -6) : videoId + '-video';
      const reply = JSON.parse(JSON.stringify({ responseContext: {}, currentVideoEndpoint: { watchEndpoint: { videoId, playlistId } },
        transportControls: { transportControlsRenderer: { promotedActions: [{ type: 'TRANSPORT_CONTROLS_BUTTON_TYPE_AV_TOGGLE',
          button: { buttonRenderer: { text: { simpleText: 'Switch' }, command: { watchEndpoint: { videoId: other } } } } }] } },
        contents: { singleColumnWatchNextResults: {
          autoplay: { autoplay: { sets: [{ mode: 'NORMAL', nextVideoRenderer: { autoplayEndpointRenderer: { endpoint: { watchEndpoint: { videoId: 'b' } } } } }] } },
          pivot: { sectionListRenderer: { contents: [{ shelfRenderer: { content: { horizontalListRenderer: { items: [wrapped('a'), wrapped('b')] } } } }] } } } } }));
      const controls = reply.transportControls.transportControlsRenderer;
      const watch = reply.contents.singleColumnWatchNextResults;
      window.press = () => {
        const command = controls.promotedActions[0].button.buttonRenderer.command;
        return command.watchEndpoint ? command.watchEndpoint.videoId : command.commandExecutorCommand.commands.map((c) => c.signalAction.signal).join();
      };
      const run = ((reply.onUiReady || {}).commandExecutorCommand || { commands: [] }).commands;
      return { starts: run.map((c) => c.watchEndpoint && c.watchEndpoint.videoId).filter(Boolean)[0],
        mode: run.map((c) => c.signalAction && c.signalAction.signal).filter(Boolean).pop(),
        press: window.press(), covers: (controls.settingActions || []).some((a) => /MUSIC_DISPLAY/.test(a.type)),
        next: watch.autoplay.autoplay.sets[0].nextVideoRenderer.autoplayEndpointRenderer.endpoint.watchEndpoint.videoId,
        list: watch.pivot.sectionListRenderer.contents[0].shelfRenderer.content.horizontalListRenderer.items.map((i) => (i.tileRenderer ? i.tileRenderer.onSelectCommand.watchEndpoint.videoId : 'both')) };
    }, [video, list]);
    await page.evaluate(() => { localStorage.setItem('songMode', 'AUDIO'); localStorage.setItem('seamless', '1'); });
    assert.deepEqual(await open('a', 'PL1'), { starts: undefined, mode: 'AUDIO_MODE', press: 'a-video', covers: false, next: 'b', list: ['a', 'b'] }, 'the version you chose, for the next songs too, whatever an older version of the app had on');
    assert.deepEqual(await open('b-video', 'PL1'), { starts: undefined, mode: 'AUDIO_MODE', press: 'AUDIO_MODE', covers: true, next: 'b', list: ['a', 'b'] }, 'a video you open gets a cover, without stopping');
    await open('a-video', 'PL1');
    await page.evaluate(() => show(true));
    await page.waitForSelector('.is-covered');
    assert.equal(await page.evaluate(() => press()), 'VIDEO_MODE');
    const saved = () => page.evaluate(() => localStorage.getItem('songMode'));
    await page.evaluate(() => show(false));
    await page.waitForTimeout(700);
    assert.equal(await saved(), 'AUDIO', 'the cover can go away without you choosing that');
    await page.evaluate(() => show(true));
    await page.waitForSelector('.is-covered');
    await page.keyboard.press('Enter');
    await page.evaluate(() => show(false));
    await page.waitForFunction(() => localStorage.getItem('songMode') === 'VIDEO', null, { timeout: 2000 });
    await page.evaluate(() => localStorage.setItem('songMode', 'AUDIO'));
    assert.deepEqual((await open('a', 'OLAK5uy_x')).list, ['a', 'b'], 'an album keeps its own songs');
    const asks = (browseId) => page.evaluate((id) => {
      const body = JSON.parse(JSON.stringify({ context: { client: {} }, browseId: id }));
      return body.browseRequestSupportedMetadata && body.browseRequestSupportedMetadata.musicBrowseRequestMetadata.musicPlaybackMode;
    }, browseId);
    assert.equal(await asks('VLOLAK5uy_x'), 'MUSIC_PLAY_BACK_MODE_AUDIO', 'an album opens in the mode you used last');
    assert.equal(await asks('VLPL1'), 'MUSIC_PLAY_BACK_MODE_AUDIO');
    assert.equal(await asks('FEtopics_music'), undefined);
    // The song you stop at on a page is loaded before you open it.
    await page.evaluate(() => {
      window.early = [];
      document.getElementById('ytlr-player__player-container-player').preloadVideoByPlayerVars = (v) => early.push(v.video_id);
      const tile = (id, name, by) => ({ tileRenderer: { header: { title: { simpleText: name }, by: { runs: [{ text: by }] } }, onSelectCommand: { watchEndpoint: { videoId: id } } } });
      JSON.parse(JSON.stringify({ responseContext: {}, contents: { list: [tile('x1', 'Same', 'One'), tile('x2', 'Same', 'Two')] } }));
      location.hash = '#/browse?c=VLx';
      document.body.insertAdjacentHTML('beforeend', '<ytlr-tile-renderer class="zylon-focus"><yt-formatted-string>Same</yt-formatted-string><yt-formatted-string>Two</yt-formatted-string></ytlr-tile-renderer>');
    });
    await page.waitForFunction(() => window.early.length, null, { timeout: 3000 });
    assert.deepEqual(await page.evaluate(() => window.early), ['x2']);
  } finally {
    await browser.close();
  }
});

// A player that shows the cover or the video, as YouTube's answers say. Answers are read with
// play(), and buttons() gives what YouTube would draw from the last one.
const playerPage = `<body><div id="container"><ytlr-watch-default class="zylon-focus">
  <ytlr-audio-player-overlay style="height:9px"><div></div><div><ytlr-thumbnail-details style="display:block;height:5px"></ytlr-thumbnail-details></div></ytlr-audio-player-overlay>
  <div class="ytp-caption-window-container" style="height:9px">words</div><ytlr-player-actions-container style="display:block;height:9px"></ytlr-player-actions-container>
  </ytlr-watch-default></div><div id="ytlr-player__player-container-player"></div><script>
  let playing = null;
  Object.assign(document.getElementById('ytlr-player__player-container-player'), { getPlayerState: () => 1, getCurrentTime: () => 9, getDuration: () => 99,
    getVideoData: () => ({ video_id: playing }), getPlayerResponse: () => window.details && { videoDetails: details } });
  const show = (on) => { document.querySelector('ytlr-audio-player-overlay').style.display = on ? 'block' : 'none'; }; show(false);
  const video = (id, type) => ({ videoId: id, playlistId: 'PL1',
    watchEndpointMusicSupportedConfigs: type && { watchEndpointMusicConfig: { musicVideoType: 'MUSIC_VIDEO_TYPE_' + type } } });
  const song = (id, type, name) => ({ tileRenderer: { metadata: { tileMetadataRenderer: { title: { simpleText: name || 'Song ' + id },
    lines: [{ lineRenderer: { items: [{ lineItemRenderer: { text: { simpleText: 'Artist' } } }] } }] } }, onSelectCommand: { watchEndpoint: video(id, type) } } });
  const card = { horizontalCardListRenderer: { cards: [{ lockupViewModel: { styling: { contentImageAspectRatio: 'LOCKUP_CONTENT_IMAGE_ASPECT_RATIO_SQUARE' },
    metadata: { lockupMetadataViewModel: { title: { content: 'The album' } } },
    contentImage: { thumbnailViewModel: { image: { sources: [60, 544].map((w) => ({ url: 'https://yt3.googleusercontent.com/art=w' + w + '-h' + w + '-l90-rj' })) } } } } }] } };
  const answer = (now, items, toggle, results, settingActions) => ({ responseContext: {}, currentVideoEndpoint: { watchEndpoint: now },
    engagementPanels: [{ engagementPanelSectionListRenderer: { content: { structuredDescriptionContentRenderer: { items: [card] } } } }],
    transportControls: { transportControlsRenderer: { settingActions, promotedActions: toggle ? [{ type: 'TRANSPORT_CONTROLS_BUTTON_TYPE_AV_TOGGLE',
      button: { buttonRenderer: { text: { simpleText: 'Switch' }, icon: { iconType: 'X' }, command: { watchEndpoint: toggle } } } }] : [] } },
    contents: { singleColumnWatchNextResults: { results, pivot: { sectionListRenderer: { contents: [{ shelfRenderer: { content: { horizontalListRenderer: { items } } } }] } } } } });
  const play = (now, items, toggle, results, settingActions) => { playing = now.videoId; location.hash = '#/watch?v=' + now.videoId + '&list=PL1';
    window.last = JSON.parse(JSON.stringify(answer(now, items, toggle, results, settingActions))); };
  const buttons = () => { const c = last.transportControls.transportControlsRenderer; return c.promotedActions.concat(c.engagementActions || []).filter((one) => one.button); };
  const draw = () => { document.querySelector('ytlr-player-actions-container').innerHTML = buttons().map((one, i) =>
    '<div idomkey="item-' + i + '"><yt-button-container style="display:block;width:9px;height:9px" aria-label="' +
    (one.button.buttonRenderer.accessibilityData ? one.button.buttonRenderer.accessibilityData.accessibilityData.label : 'Switch') + '"></yt-button-container></div>').join(''); };
  const pressVideo = () => { const c = buttons().filter((one) => /AV_TOGGLE/.test(one.type))[0]; if (!c) return 'no button';
    const command = c.button.buttonRenderer.command;
    return command.watchEndpoint ? command.watchEndpoint.videoId : command.commandExecutorCommand.commands.map((one) => (one.watchEndpoint ? one.watchEndpoint.videoId : one.signalAction.signal)).join(); };
  </script>`;

async function openPlayer(browser, settings) {
  const page = await browser.newPage();
  await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: playerPage }));
  await page.route(/ytimg|googleusercontent/, (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="720"/>' }));
  await page.addInitScript((all) => { Object.keys(all).forEach((name) => { if (!localStorage.getItem(name)) localStorage.setItem(name, all[name]); }); }, settings);
  await addUserScript(page);
  await page.goto('https://www.youtube.com/tv#/watch?v=first&list=PL1');
  return page;
}

test('any music video can be switched between list and video, also in lists without both versions', async () => {
  const browser = await chromium.launch();
  try {
    const page = await openPlayer(browser, { songMode: 'AUDIO' });
    // Only the button tells that the video has a song.
    await page.evaluate(() => { play(video('v', 'OMV'), [song('v', 'OMV'), song('w', 'OMV')], video('s', 'ATV')); show(true); });
    await page.waitForSelector('.is-covered.has-queue');
    assert.equal(await page.evaluate(() => pressVideo()), 'VIDEO_MODE');
    await page.keyboard.press('Enter');
    await page.evaluate(() => show(false));
    await page.waitForFunction(() => localStorage.getItem('songMode') === 'VIDEO', null, { timeout: 2000 });
    assert.equal(await page.evaluate(() => pressVideo()), 'AUDIO_MODE', 'and back');
    // YouTube has no button for this one.
    await page.evaluate(() => { localStorage.setItem('songMode', 'AUDIO'); play(video('w', 'OMV'), [song('v', 'OMV'), song('w', 'OMV')]); show(true); });
    await page.waitForSelector('.is-covered.has-queue');
    assert.equal(await page.evaluate(() => pressVideo()), 'VIDEO_MODE');
    // A podcast isn't a song with a video.
    assert.equal(await page.evaluate(() => { play(video('p', 'PODCAST_EPISODE'), [song('p', 'PODCAST_EPISODE')]); return pressVideo(); }), 'no button');
    await page.close();
  } finally {
    await browser.close();
  }
});

test('the player decides whether it is a song or a music video, as the page can look the same', async () => {
  const browser = await chromium.launch();
  try {
    const page = await openPlayer(browser, { songMode: 'VIDEO' });
    const has = () => page.evaluate(() => buttons().some((one) => one.type === 'LIST'));
    const open = (id, type, toggle) => page.evaluate(([id, type, toggle]) => {
      const kind = type && 'MUSIC_VIDEO_TYPE_' + type;
      window.details = { videoId: id, musicVideoType: kind };
      // Nothing in the answer itself tells what it is.
      play(video(id), [song(id), song('other')], toggle && video(toggle), { musicWatchMetadataRenderer: { title: { simpleText: 'A' } } });
    }, [id, type, toggle]);
    for (const [id, type, toggle] of [['v', 'OMV', 's'], ['w', 'OMV'], ['x', '', 'y']]) {
      await open(id, type, toggle);
      assert.equal(await has(), false, 'no song list button in the video player: ' + id);
      await page.waitForTimeout(700);
      // Turning the video off covers it. Loading the song would take seconds.
      assert.equal(await page.evaluate(() => pressVideo()), 'AUDIO_MODE', id);
      await page.keyboard.press('Enter');
      await page.evaluate(() => show(true));
      await page.waitForFunction(() => localStorage.getItem('songMode') === 'AUDIO', null, { timeout: 2000 });
      await page.waitForSelector('.is-covered.has-queue');
      assert.equal(await has(), true, 'it is there with the list');
      assert.equal(await page.evaluate(() => pressVideo()), 'VIDEO_MODE', id);
      await page.keyboard.press('Enter');
      await page.evaluate(() => show(false));
      await page.waitForFunction(() => localStorage.getItem('songMode') === 'VIDEO', null, { timeout: 2000 });
      assert.equal(await has(), false);
    }
    // The song itself has a list, and its button loads the video.
    await open('a', 'ATV', 'b');
    assert.equal(await has(), true);
    assert.equal(await page.evaluate(() => pressVideo()), 'b');

    // The player can know later than the page.
    for (const [id, type, press] of [['late-video', 'OMV', 'AUDIO_MODE'], ['late-song', 'ATV', 'b']]) {
      await page.evaluate((id) => {
        window.details = null;
        play(video(id), [song(id)], video('b'), { musicWatchMetadataRenderer: {} });
      }, id);
      assert.equal(await has(), false);
      await page.evaluate(([id, type]) => { window.details = { videoId: id, musicVideoType: 'MUSIC_VIDEO_TYPE_' + type }; }, [id, type]);
      assert.equal(await has(), type === 'ATV');
      assert.equal(await page.evaluate(() => pressVideo()), press, id);
    }
    await page.close();
  } finally {
    await browser.close();
  }
});

test('subtitles are hidden under the cover, and shown with the video', async () => {
  const browser = await chromium.launch();
  try {
    const page = await openPlayer(browser, { songMode: 'AUDIO' });
    const words = () => page.evaluate(() => getComputedStyle(document.querySelector('.ytp-caption-window-container')).display);
    await page.evaluate(() => { play(video('v', 'OMV'), [song('v', 'OMV')]); show(true); });
    await page.waitForSelector('.has-queue.no-video');
    assert.equal(await words(), 'none');
    await page.evaluate(() => show(false));
    await page.waitForSelector('html:not(.no-video)', { state: 'attached' });
    assert.equal(await words(), 'block');
  } finally {
    await browser.close();
  }
});

test('a music video gets the cover of its own song or album, in full size', async () => {
  const browser = await chromium.launch();
  try {
    const page = await openPlayer(browser, { songMode: 'AUDIO' });
    const cover = () => page.evaluate(() => /url\("(.*?)"\)/.exec(getComputedStyle(document.querySelector('ytlr-audio-player-overlay ytlr-thumbnail-details')).backgroundImage)[1]);
    const comes = (part) => page.waitForFunction((one) => getComputedStyle(document.querySelector('ytlr-audio-player-overlay ytlr-thumbnail-details')).backgroundImage.includes(one), part, { timeout: 3000 });
    // Two videos after each other aren't each other's songs.
    await page.evaluate(() => { play(video('v', 'OMV'), [song('v', 'OMV'), song('w', 'OMV'), song('s', 'ATV')]); show(true); });
    await comes('art=w720');
    assert.equal(await cover(), 'https://yt3.googleusercontent.com/art=w720-h720-l90-rj');
    // With its song next to it, it's the song's.
    await page.evaluate(() => { play(video('x', 'OMV'), [{ playlistPanelVideoWrapperRenderer: { primaryRenderer: song('x', 'OMV'), counterpart: [{ counterpartRenderer: song('y', 'ATV') }] } }, song('z', 'ATV')]); });
    await comes('/vi/y/hq720');
    // YouTube sends a tiny picture for sizes it doesn't have. The smaller one that it has then
    // comes with black bars, which are cut off.
    await page.route(/vi\/t\/(hq720|maxresdefault)/, (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90"/>' }));
    await page.evaluate(() => { card.horizontalCardListRenderer.cards = []; play(video('t', 'ATV'), [song('t', 'ATV')]); });
    await comes('/vi/t/sddefault');
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('ytlr-audio-player-overlay ytlr-thumbnail-details')).backgroundSize), 'auto 134%');
  } finally {
    await browser.close();
  }
});

test('a button hides the list, and the cover grows with the song, artist and album beside it', async () => {
  const browser = await chromium.launch();
  try {
    const page = await openPlayer(browser, { songMode: 'AUDIO' });
    const names = () => page.evaluate(() => buttons().map((one) => one.type));
    const look = () => page.evaluate(() => [document.documentElement.classList.contains('big-cover'), getComputedStyle(document.getElementById('queue')).visibility,
      Math.round(document.querySelector('ytlr-thumbnail-details').getBoundingClientRect().width / innerWidth * 1000) / 10]);
    const press = () => page.evaluate(() => {
      document.querySelector('[data-button=list]').classList.add('zylon-focus');
      const event = new Event('keydown', { bubbles: true });
      event.keyCode = 13;
      document.body.dispatchEvent(event);
      return document.documentElement.classList.contains('big-cover');
    });
    await page.evaluate(() => { play(video('v', 'OMV'), [song('v', 'OMV', 'A song'), song('w', 'OMV')]); show(true); });
    await page.waitForSelector('.is-covered.has-queue');
    assert.ok((await names()).includes('LIST'));
    await page.evaluate(() => draw());
    await page.waitForSelector('[data-button=list][data-on=yes]', { state: 'attached' });
    assert.deepEqual(await look(), [false, 'visible', 18.8]);
    assert.equal(await press(), true, 'at once, before YouTube does anything');
    assert.deepEqual(await page.evaluate(() => Array.from(document.getElementById('big-info').children).map((one) => one.textContent)), ['A song', 'Artist', 'The album']);
    await page.waitForTimeout(600);
    assert.deepEqual(await look(), [true, 'hidden', 30.6]);
    // It stays that way for the next song, and after the app was closed.
    await page.evaluate(() => { play(video('w', 'OMV'), [song('v', 'OMV', 'A song'), song('w', 'OMV', 'Another')]); });
    await page.waitForFunction(() => document.getElementById('big-info').firstChild.textContent === 'Another', null, { timeout: 2000 });
    assert.equal(await page.evaluate(() => localStorage.getItem('listHidden')), '1');
    await page.evaluate(() => draw());
    await page.waitForSelector('[data-button=list]:not([data-on=yes])', { state: 'attached' });
    assert.equal(await press(), false, 'and back');
    await page.waitForTimeout(600);
    assert.deepEqual(await look(), [false, 'visible', 18.8]);
    // YouTube may have drawn its buttons again just before you press.
    assert.equal(await page.evaluate(() => {
      const button = document.querySelector('[data-button=list]');
      button.removeAttribute('data-button');
      button.classList.remove('zylon-focus');
      button.querySelector('yt-button-container').classList.add('zylon-focus');
      const event = new Event('keydown', { bubbles: true });
      event.keyCode = 13;
      document.body.dispatchEvent(event);
      return document.documentElement.classList.contains('big-cover');
    }), true, 'a button that was just drawn works too');
    await page.waitForTimeout(400);
    // With the pointer, and YouTube's place for messages over the button.
    assert.equal(await page.evaluate(() => {
      const over = document.body.appendChild(document.createElement('yt-toast-stage'));
      const at = document.querySelector('[data-button=list]').getBoundingClientRect();
      const click = (x, y) => over.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, clientX: x, clientY: y }));
      click(at.left - 50, at.top - 50);
      const before = document.documentElement.classList.contains('big-cover');
      click(at.left + at.width / 2, at.top + at.height / 2);
      over.remove();
      return before + ' ' + document.documentElement.classList.contains('big-cover');
    }), 'true false', 'only a click on the button counts');
    await page.evaluate(() => { localStorage.setItem('songMode', 'VIDEO'); show(false); });
    assert.equal((await names()).includes('LIST'), false, 'not with a video');
  } finally {
    await browser.close();
  }
});

test('without video, a song opens as the list and keeps its cover when the next one is chosen', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const typed = (id, type) => ({ tileRenderer: { metadata: { tileMetadataRenderer: { title: { simpleText: 'Song ' + id } } },
      onSelectCommand: { watchEndpoint: { videoId: id, playlistId: 'PL1',
        watchEndpointMusicSupportedConfigs: { watchEndpointMusicConfig: { musicVideoType: 'MUSIC_VIDEO_TYPE_' + type } } } } } });
    const wrapped = (id) => ({ playlistPanelVideoWrapperRenderer: { primaryRenderer: typed(id, 'ATV'), counterpart: [{ counterpartRenderer: typed(id + '-video', 'OMV') }] } });
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body style="margin:0"><style>ytlr-watch-page *{display:block;min-height:5px}</style>
      <ytlr-player style="display:block;position:relative;height:50px"><video></video></ytlr-player><ytlr-watch-page><ytlr-watch-default class="zylon-focus">
      <ytlr-audio-player-overlay style="display:none"><div></div><div><ytlr-thumbnail-details></ytlr-thumbnail-details></div></ytlr-audio-player-overlay>
      <ytlr-player-actions-container><div idomkey="playPause"><yt-button-container>x</yt-button-container></div></ytlr-player-actions-container>
      </ytlr-watch-default></ytlr-watch-page>` }));
    await page.addInitScript(() => localStorage.setItem('songMode', 'AUDIO'));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/browse?c=VLPL1');
    await page.evaluate((r) => { JSON.parse(r); location.hash = '#/watch?v=a-video&list=PL1'; },
      JSON.stringify({ responseContext: {}, contents: { list: [typed('a-video', 'OMV'), typed('b', 'ATV')] } }));
    const video = () => page.evaluate(() => getComputedStyle(document.querySelector('video')).visibility);
    await page.waitForSelector('.is-starting.has-queue #start-cover', { state: 'attached', timeout: 1000 });
    assert.equal(await video(), 'hidden', 'no video before the list');
    assert.match(await page.evaluate(() => document.getElementById('start-cover').style.backgroundImage), /vi\/a-video\//, 'the song has a picture until its cover is known');
    await page.evaluate((r) => JSON.parse(r), JSON.stringify({ responseContext: {}, currentVideoEndpoint: { watchEndpoint: { videoId: 'a-video', playlistId: 'PL1' } },
      transportControls: { transportControlsRenderer: { promotedActions: [] } },
      contents: { singleColumnWatchNextResults: { pivot: { sectionListRenderer: { contents: [
        { shelfRenderer: { content: { horizontalListRenderer: { items: [wrapped('a'), wrapped('b')] } } } }] } } } } }));
    await page.waitForFunction(() => /vi\/a\//.test(document.getElementById('start-cover').style.backgroundImage), null, { timeout: 1000 });
    assert.equal(await video(), 'hidden', 'until YouTube has the cover over it');
    await page.evaluate(() => { document.querySelector('ytlr-audio-player-overlay').style.display = ''; });
    await page.waitForSelector('html.is-covered:not(.is-starting)', { timeout: 1000 });
    const fades = () => page.evaluate(() => getComputedStyle(document.querySelector('ytlr-audio-player-overlay')).animationName);
    assert.equal(await fades(), 'none', "a fade would let the video through");
    // Going to the next song: the picture of the player has that song's cover, at its own size.
    await page.evaluate(() => { document.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); location.hash = '#/watch?v=b&list=PL1'; });
    await page.waitForSelector('#picture ytlr-thumbnail-details', { state: 'attached', timeout: 1000 });
    await page.waitForSelector('html:not(.is-covered)', { state: 'attached' });
    const cover = await page.evaluate(() => { const c = document.querySelector('#picture ytlr-thumbnail-details');
      return [Math.round(c.offsetWidth / innerWidth * 1e4) / 100, (/vi\/([^/]*)\//.exec(getComputedStyle(c).backgroundImage) || [])[1]]; });
    assert.deepEqual(cover, [18.75, 'b']);
  } finally {
    await browser.close();
  }
});

test('what the player needs is asked for while you are on a song, and the list comes from its page', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const track = (id) => ({ tileRenderer: { header: { trackTileHeaderRenderer: { index: { simpleText: '1' }, title: { simpleText: 'Song ' + id }, duration: { simpleText: '2:3' + id.length } } },
      onSelectCommand: { clickTrackingParams: 'x', watchEndpoint: { videoId: id, playlistId: 'PL1' } } } });
    const asked = [];
    let fails = false;
    await page.route(/^https:/, (r) => {
      const url = r.request().url();
      if (!/youtubei/.test(url)) {
        return r.fulfill({ contentType: 'text/html', body: `<body><div id="ytlr-player__player-container-player"></div>
          <ytlr-watch-default class="zylon-focus"><ytlr-audio-player-overlay style="display:block;height:9px"></ytlr-audio-player-overlay></ytlr-watch-default>
          <script>document.getElementById('ytlr-player__player-container-player').preloadVideoByPlayerVars = () => {};</script>` });
      }
      if (/browse/.test(url)) return r.fulfill({ json: {} });
      const body = JSON.parse(r.request().postData());
      asked.push(body.videoId);
      if (fails) { fails = false; return r.fulfill({ status: 500, body: '' }); }
      return r.fulfill({ json: { nr: asked.length, contents: { singleColumnWatchNextResults: {} } } });
    });
    await page.addInitScript(() => localStorage.setItem('songMode', 'AUDIO'));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/browse?c=VLPL1');
    // As YouTube's own code asks.
    const ask = (name, body) => page.evaluate(([to, what]) => new Promise((done) => {
      const request = new XMLHttpRequest();
      request.onreadystatechange = () => { if (request.readyState === 4) done([request.status, request.responseText]); };
      request.open('POST', 'https://www.youtube.com/youtubei/v1/' + to + '?t=1', true);
      request.setRequestHeader('X-Test', '1');
      request.send(JSON.stringify({ context: { client: {} }, ...what }));
    }), [name, body]);
    await ask('browse', { browseId: 'VLPL1' });
    await page.evaluate((r) => JSON.parse(r), JSON.stringify({ responseContext: {}, contents: { list: ['a', 'b', 'c'].map(track) } }));
    const stop = async (id) => {
      const before = asked.length;
      await page.evaluate((name) => {
        document.querySelectorAll('ytlr-tile-renderer').forEach((one) => one.remove());
        document.body.insertAdjacentHTML('beforeend', '<ytlr-tile-renderer class="zylon-focus"><yt-formatted-string>Song ' + name + '</yt-formatted-string></ytlr-tile-renderer>');
      }, id);
      for (let i = 0; i < 40 && asked.length === before; i++) await page.waitForTimeout(50);
      await page.waitForTimeout(100);
    };
    const question = (videoId, more) => ({ videoId, playlistId: 'PL1', playlistIndex: 0, contentCheckOk: true, racyCheckOk: true,
      playbackContext: { lactMilliseconds: '7' }, autonavState: 'STATE_NONE', ...more });
    await stop('a');
    assert.deepEqual(asked, ['a']);
    let [status, text] = await ask('next', question('a', { autonavState: 'STATE_ON' }));
    assert.deepEqual([status, JSON.parse(text).nr, asked.length], [200, 1, 1], 'answered with what was asked before');
    assert.equal(JSON.parse((await ask('next', question('a')))[1]).nr, 2, 'only once');
    await stop('b');
    assert.equal(JSON.parse((await ask('next', question('b', { params: 'other' })))[1]).nr, 4, 'another question goes to YouTube');
    fails = true;
    await stop('c');
    [status, text] = await ask('next', question('c'));
    assert.deepEqual([status, JSON.parse(text).nr], [200, 6], 'so does one that went wrong');
    // The list is there before any answer, with the names as the page has them.
    await page.evaluate(() => { document.querySelector('ytlr-tile-renderer').remove(); location.hash = '#/watch?v=b&list=PL1'; });
    await page.waitForFunction(() => [...document.querySelectorAll('.has-queue #queue b')].map((b) => b.textContent).join() === 'Song a,Song b,Song c', null, { timeout: 1000 });
    assert.equal(await page.textContent('#queue u'), '2:31');
    assert.deepEqual(await page.evaluate(() => [document.querySelector('#start-info b').textContent, document.querySelector('#start-info').className,
      document.querySelector('#start-cover').style.backgroundImage.includes('/vi/b/')]), ['Song b', 'title buttons', true], 'and so are the title, buttons and cover');
    const info = () => page.evaluate(() => !!document.querySelector('#start-info'));
    await page.evaluate(() => { location.hash = '#/browse?c=VLPL1'; });
    await page.waitForTimeout(50);
    assert.equal(await info(), false, 'gone when you go back');
    await page.evaluate(() => { location.hash = '#/watch?v=b&list=PL1'; });
    await page.waitForFunction(() => document.querySelector('#start-info') && document.documentElement.classList.contains('has-queue'), null, { timeout: 1000 });
    // YouTube's messages stay for seconds.
    await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<yt-overlay-toast-renderer style="display:block;position:fixed;top:20px">Hello</yt-overlay-toast-renderer>'));
    await page.waitForTimeout(700);
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('has-queue')), true, 'the list stays');
  } finally {
    await browser.close();
  }
});

test('a page is asked for while you are on its tile, and kept until something changes it', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const tile = (id) => ({ tileRenderer: { metadata: { tileMetadataRenderer: { title: { simpleText: 'List ' + id } } },
      onSelectCommand: { clickTrackingParams: 'x', browseEndpoint: { browseId: 'VL' + id } } } });
    const asked = [];
    await page.route(/^https:/, (r) => {
      const url = r.request().url();
      if (!/youtubei/.test(url)) return r.fulfill({ contentType: 'text/html', body: '<body><div>YouTube</div>' });
      if (!/browse/.test(url)) return r.fulfill({ json: {} });
      asked.push(JSON.parse(r.request().postData()).browseId);
      return r.fulfill({ json: { nr: asked.length, contents: { tvBrowseRenderer: {} } } });
    });
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/browse?c=FEother');
    const ask = (name, body) => page.evaluate(([to, what]) => new Promise((done) => {
      const request = new XMLHttpRequest();
      request.onreadystatechange = () => { if (request.readyState === 4) done(JSON.parse(request.responseText).nr); };
      request.open('POST', 'https://www.youtube.com/youtubei/v1/' + to + '?t=1', true);
      request.send(JSON.stringify({ context: { client: {} }, ...what }));
    }), [name, body]);
    assert.equal(await ask('browse', { browseId: 'FEother' }), 1);
    await page.evaluate((r) => JSON.parse(r), JSON.stringify({ responseContext: {}, contents: { list: ['a', 'b', 'c'].map(tile) } }));
    const stop = (id, time) => page.evaluate(async ([name, ms]) => {
      document.querySelectorAll('ytlr-tile-renderer').forEach((one) => one.remove());
      document.body.insertAdjacentHTML('beforeend', '<ytlr-tile-renderer class="zylon-focus"><yt-formatted-string>List ' + name + '</yt-formatted-string></ytlr-tile-renderer>');
      await new Promise((done) => setTimeout(done, ms));
    }, [id, time]);
    const lists = () => asked.filter((id) => /^VL/.test(id));
    await stop('a', 500);
    assert.deepEqual(lists(), ['VLa'], 'asked for before you open it');
    const first = await ask('browse', { browseId: 'VLa' });
    assert.equal(await ask('browse', { browseId: 'VLa' }), first, 'the same page again, without the wait');
    assert.deepEqual(lists(), ['VLa']);
    await stop('b', 40);
    await stop('c', 500);
    assert.deepEqual(lists(), ['VLa', 'VLc'], 'not for the tiles on the way');
    // YouTube's questions about how things go change nothing, adding a song to a list can.
    await ask('log_event', {});
    await ask('player', { videoId: 'x' });
    assert.equal(await ask('browse', { browseId: 'VLa' }), first);
    await ask('playlist/create', {});
    assert.notEqual(await ask('browse', { browseId: 'VLa' }), first, 'asked for again after a change');
    assert.deepEqual(lists(), ['VLa', 'VLc', 'VLa']);
    await ask('browse', { browseId: 'VLa', continuation: 'more' });
    assert.equal(lists().length, 4, 'the rest of a list is always asked for');
  } finally {
    await browser.close();
  }
});

test('the title and list are asked for before the song plays, and nothing of the previous one shows', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body>
      <div id="ytlr-player__player-container-player"><video></video></div>
      <ytlr-watch-default class="zylon-focus"><ytlr-progress-bar><div><div></div><div id="line" style="width:50px">.</div></div></ytlr-progress-bar></ytlr-watch-default>` }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/watch?v=one&list=PL1');
    await page.evaluate(fakePlayer);
    // As YouTube waits for a song to play. Any other listener is left alone.
    const wait = (id) => page.evaluate((name) => {
      window.asked = [];
      app.loadVideoByPlayerVars({ video_id: name });
      const k = () => { asked.push(name); app.removeEventListener('onPlaybackPauseAtStart', l); };
      const l = function () { k(); };
      const other = function (a) { asked.push('other ' + a); };
      app.addEventListener('onPlaybackPauseAtStart', other);
      app.addEventListener('onPlaybackPauseAtStart', l);
      window.leave = () => app.removeEventListener('onPlaybackPauseAtStart', l);
    }, id);
    const asked = () => page.evaluate(() => asked);
    const line = () => page.evaluate(() => document.querySelector('#line').offsetWidth);
    const plays = () => page.evaluate(() => tell('onStateChange', 1));
    assert.equal(await line(), 50);
    await wait('two');
    assert.deepEqual([await asked(), await line()], [[], 0], 'the sound goes first');
    await page.waitForTimeout(900);
    assert.deepEqual(await asked(), [], 'nor while the TV still lets go of the old song');
    await page.evaluate(() => document.querySelector('video').dispatchEvent(new Event('loadstart')));
    await page.waitForTimeout(500);
    assert.deepEqual(await asked(), ['two'], 'once, though it still does not play');
    await plays();
    await page.waitForTimeout(700);
    assert.deepEqual([await asked(), await line()], [['two'], 50], 'the bar is back when it plays');
    await wait('three');
    await page.evaluate(() => { leave(); document.querySelector('video').dispatchEvent(new Event('loadstart')); });
    await page.waitForTimeout(900);
    assert.deepEqual(await asked(), [], 'not when YouTube no longer waits for it');
  } finally {
    await browser.close();
  }
});

// YouTube's player, as far as the script uses it.
function fakePlayer() {
  window.calls = [];
  window.state = 1;
  window.now = 5;
  let playing = null;
  const listeners = {};
  window.tell = (type, what) => { if (type === 'onStateChange') state = what; (listeners[type] || []).forEach((l) => l(what)); };
  window.api = {
    addEventListener: (type, listener) => (listeners[type] = listeners[type] || []).push(listener),
    removeEventListener: (type, listener) => { listeners[type] = (listeners[type] || []).filter((l) => l !== listener); },
    getPlayerState: () => state, getVideoData: () => ({ video_id: playing }), getCurrentTime: () => now, getDuration: () => 100,
    loadVideoByPlayerVars: (v) => { calls.push([v.video_id, v.audio_only ? 'sound' : 'picture', v.start].join(' ').trim()); playing = v.video_id; state = 3; },
    stopVideo: () => {}, pauseVideo: () => {}, playVideo: () => {}, seekTo: () => {}, setInline: () => {}, mute: () => {},
  };
  window.yt = {};
  yt.player = { instances: {} };
  yt.player.instances.createFromWebPlayerContextConfig = () => api;
  window.app = yt.player.instances.createFromWebPlayerContextConfig();
}

test('without video, only the sound is loaded, and the picture when there is something to see', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body>
      <div id="ytlr-player__player-container-player"><video></video></div>
      <ytlr-watch-default class="zylon-focus"><ytlr-audio-player-overlay style="display:block;height:9px"></ytlr-audio-player-overlay></ytlr-watch-default>` }));
    await addUserScript(page);
    const open = async (mode) => {
      await page.goto('https://www.youtube.com/tv?' + Math.random() + '#/watch?v=one&list=PL1');
      await page.evaluate((m) => { localStorage.clear(); localStorage.songMode = m; }, mode);
      await page.evaluate(fakePlayer);
    };
    const calls = () => page.evaluate(() => calls.splice(0));
    const load = async (id, more) => {
      await page.evaluate(([v, m]) => { location.hash = '#/watch?v=' + v + '&list=PL1'; app.loadVideoByPlayerVars({ video_id: v, list: 'PL1', ...m }); }, [id, more]);
      return calls();
    };
    const answer = (id, type, isMusic) => page.evaluate((r) => JSON.parse(r), JSON.stringify({ responseContext: {}, videoDetails: { videoId: id, musicVideoType: type },
      currentVideoEndpoint: { watchEndpoint: { videoId: id, playlistId: 'PL1' } }, contents: { singleColumnWatchNextResults: isMusic ? { results: { musicWatchMetadataRenderer: {} } } : {} } }));
    const plays = async (type) => { await page.evaluate((t) => tell(t, 1), 'onStateChange'); await page.waitForTimeout(type || 400); return calls(); };

    await open('VIDEO');
    assert.deepEqual(await load('one'), ['one picture']);
    await open('AUDIO');
    assert.deepEqual(await load('one'), ['one sound']);
    assert.deepEqual(await load('one', { is_inline_playback_no_ad: '1' }), ['one picture'], 'not for previews');

    // Turning video on for a music video brings its picture, where the song is.
    await answer('clip', 'MUSIC_VIDEO_TYPE_OMV', true);
    assert.deepEqual(await load('clip', { oauth_token: 'x' }), ['clip sound']);
    assert.deepEqual(await plays(), []);
    await page.evaluate(() => { now = 42; localStorage.songMode = 'VIDEO'; });
    await page.waitForTimeout(400);
    assert.deepEqual(await calls(), ['clip picture 42']);
    assert.deepEqual(await plays(), [], 'only once');

    // Something that isn't music has no cover.
    await open('AUDIO');
    await answer('talk', undefined, false);
    assert.deepEqual(await load('talk'), ['talk picture']);

    // A TV that can't do it gets the picture too, and YouTube isn't told that it went wrong.
    await page.evaluate(() => { window.errors = []; app.addEventListener('onError', (e) => errors.push(e)); now = 0; });
    const errors = () => page.evaluate(() => errors.splice(0));
    for (const id of ['bad', 'worse']) {
      assert.deepEqual(await load(id), [id + ' sound']);
      await page.evaluate(() => tell('onError', 5));
      assert.deepEqual(await calls(), [id + ' picture']);
      assert.deepEqual(await errors(), []);
      await plays();
    }
    assert.deepEqual(await load('third'), ['third picture'], 'after two of them it stays that way');
    await page.evaluate(() => tell('onError', 6));
    assert.deepEqual([await calls(), await errors()], [[], [6]], 'this one is a real one');
  } finally {
    await browser.close();
  }
});

test('the sound goes first only with video on, and a player it cannot help is left alone', async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body>
      <div id="ytlr-player__player-container-player"><video></video></div><ytlr-watch-default class="zylon-focus"></ytlr-watch-default>` }));
    await page.addInitScript(() => {
      window.mixers = 0;
      const Real = AudioContext;
      window.AudioContext = function () { mixers++; return new Real(); };
    });
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv');
    for (const mode of ['AUDIO', 'VIDEO', 'missed']) {
      await page.evaluate((m) => {
        localStorage.clear();
        localStorage.songMode = m === 'AUDIO' ? m : 'VIDEO';
        if (m === 'missed') { localStorage.pictureMissed = 2; localStorage.pictureMissedAt = Date.now(); }
      }, mode);
      await page.goto('https://www.youtube.com/tv?' + Math.random() + '#/watch?v=one&list=PL1');
      await page.evaluate(fakePlayer);
      const result = await page.evaluate(async () => {
        const video = document.querySelector('video');
        const source = new MediaSource();
        app.loadVideoByPlayerVars({ video_id: 'one', list: 'PL1' });
        video.src = URL.createObjectURL(source);
        await new Promise((done) => source.addEventListener('sourceopen', done));
        const buffer = source.addSourceBuffer('audio/webm; codecs="opus"');
        buffer.appendBuffer(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]));
        await new Promise((done) => setTimeout(done, 300));
        app.loadVideoByPlayerVars({ video_id: 'two', list: 'PL1' });
        app.pauseVideo();
        return { calls, mixers, muted: video.muted, own: video.hasOwnProperty('muted'), rate: video.playbackRate, cover: !!document.querySelector('#wait-cover') };
      });
      assert.deepEqual(result, { calls: mode === 'AUDIO' ? ['one sound', 'two sound'] : ['one picture', 'two picture'], mixers: mode === 'VIDEO' ? 1 : 0, muted: false, own: false, rate: 1, cover: false });
    }
  } finally {
    await browser.close();
  }
});

test('with Load times on, moving between buttons shows how long that takes', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body><div id="ytlr-player__player-container-player"></div>
      <ytlr-watch-default><button class="zylon-focus">a</button><button>b</button></ytlr-watch-default>
      <script>addEventListener('keydown', () => setTimeout(() => document.querySelectorAll('button').forEach((b) => b.classList.toggle('zylon-focus')), 100));</script>` }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/watch?v=one');
    await page.evaluate(() => { localStorage.loadTimes = '1'; });
    await page.evaluate(fakePlayer);
    for (let i = 0; i < 4; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(250); }
    await page.waitForFunction(() => /^Button presses: 4 /.test((document.querySelector('#load-times') || {}).textContent), null, { timeout: 4000 });
    const moved = Number(/Moved after: ([\d.]+)/.exec(await page.textContent('#load-times'))[1]);
    assert.ok(moved >= 0.1 && moved < 0.4, String(moved));
  } finally {
    await browser.close();
  }
});

test('the player is there when you let go of OK, unless you hold it or nothing opens', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const track = (id) => ({ tileRenderer: { header: { trackTileHeaderRenderer: { title: { simpleText: 'Song ' + id }, duration: { simpleText: '2:31' } } },
      onSelectCommand: { watchEndpoint: { videoId: id, playlistId: 'PL1' } } } });
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body><div id="container"><ytlr-surface-page style="display:block">
      <ytlr-tile-renderer class="zylon-focus" style="display:block"><yt-formatted-string>Song a</yt-formatted-string></ytlr-tile-renderer></ytlr-surface-page></div>` }));
    await page.addInitScript(() => { if (!localStorage.songMode) localStorage.songMode = 'AUDIO'; });
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/browse?c=VLPL1');
    await page.evaluate((r) => {
      JSON.parse(r);
      window.ups = [];
      document.addEventListener('keyup', () => ups.push(document.documentElement.classList.contains('is-opening')));
    }, JSON.stringify({ responseContext: {}, contents: { list: ['a', 'b'].map(track) } }));
    const see = () => page.evaluate(() => {
      const info = document.getElementById('start-info');
      const cover = document.getElementById('start-cover');
      return [!!info && getComputedStyle(info).display !== 'none' && info.children[0].textContent, !!cover && getComputedStyle(cover).display !== 'none' && cover.style.backgroundImage.includes('/vi/a/'),
        getComputedStyle(document.querySelector('ytlr-surface-page')).opacity];
    });
    await page.keyboard.press('Enter', { delay: 50 });
    assert.deepEqual(await see(), ['Song a', true, '0']);
    await page.waitForTimeout(100);
    assert.deepEqual(await page.evaluate(() => ups.splice(0)), [true], 'YouTube hears it after that');
    await page.waitForTimeout(1700);
    assert.deepEqual(await see(), [false, false, '1'], 'the page is back when nothing opened');
    await page.keyboard.press('Enter', { delay: 600 });
    assert.deepEqual(await see(), [false, false, '1'], 'held down, YouTube opens its menu');
    assert.deepEqual(await page.evaluate(() => ups.splice(0)), [false]);

    // With the list, which is known from the page.
    await page.keyboard.press('Enter', { delay: 50 });
    await page.evaluate(() => { location.hash = '#/watch?v=a&list=PL1'; });
    await page.waitForFunction(() => [...document.querySelectorAll('.has-queue #queue b')].map((b) => b.textContent).join() === 'Song a,Song b', null, { timeout: 1500 });
    await page.evaluate(() => { location.hash = '#/browse?c=VLPL1'; });
    await page.waitForTimeout(200);
    assert.deepEqual(await see(), [false, false, '1']);

    await page.evaluate(() => { localStorage.songMode = 'VIDEO'; });
    await page.keyboard.press('Enter', { delay: 50 });
    assert.deepEqual(await see(), [false, false, '1'], 'a video has no cover');
  } finally {
    await browser.close();
  }
});

test('with lyrics on, the next song opens with room for them, and they come without the wait', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body><style>ytlr-watch-default * { display: block; min-height: 5px }</style><ytlr-watch-default class="zylon-focus">
      <ytlr-audio-player-overlay><ytlr-lyrics-container>La la</ytlr-lyrics-container><ytlr-thumbnail-details></ytlr-thumbnail-details></ytlr-audio-player-overlay></ytlr-watch-default>` }));
    await page.addInitScript(() => { localStorage.songMode = 'AUDIO'; });
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/watch?v=a&list=PL1');
    // YouTube's own timer for the lyrics, and another one.
    const waited = await page.evaluate(() => new Promise((done) => {
      const from = Date.now();
      const c = { state: { lyricsMode: true } };
      const times = [];
      const end = (i) => { times[i] = Date.now() - from; if (times[0] >= 0 && times[1] >= 0) done(times); };
      setTimeout(function () { c.state.lyricsMode && end(0); }, 1000);
      setTimeout(() => end(1), 1000);
    }));
    assert.ok(waited[0] < 300 && waited[1] >= 950, waited.join());
    const tile = (id) => ({ tileRenderer: { metadata: { tileMetadataRenderer: { title: { simpleText: 'Song ' + id } } }, onSelectCommand: { watchEndpoint: { videoId: id, playlistId: 'PL1' } } } });
    const answer = (id, lyrics) => page.evaluate((r) => JSON.parse(r), JSON.stringify({ responseContext: {}, currentVideoEndpoint: { watchEndpoint: { videoId: id, playlistId: 'PL1' } },
      transportControls: { transportControlsRenderer: { promotedActions: [] } },
      contents: { singleColumnWatchNextResults: { results: lyrics ? { lyricContentRenderer: { musicLyricContentRenderer: { timedLyricLines: [{}] } } } : {},
        pivot: { sectionListRenderer: { contents: [{ shelfRenderer: { content: { horizontalListRenderer: { items: ['a', 'b', 'c'].map(tile) } } } }] } } } } }));
    const classes = () => page.evaluate(() => ['lyrics-come', 'has-queue'].filter((name) => document.documentElement.classList.contains(name)).join());
    await answer('a', true);
    await page.waitForTimeout(1400);
    assert.equal(await classes(), '');
    await page.evaluate(() => { document.querySelector('ytlr-lyrics-container').style.display = 'none'; location.hash = '#/watch?v=b&list=PL1'; });
    await page.waitForTimeout(150);
    assert.equal(await classes(), 'lyrics-come', 'not the list');
    assert.deepEqual(await page.evaluate(() => { const c = document.getElementById('start-cover'); return [getComputedStyle(c).display, Math.round(c.offsetLeft / innerWidth * 100), document.querySelector('#start-info b').textContent]; }),
      ['block', 66, 'Song b']);
    await answer('b', true);
    await page.evaluate(() => { const old = document.querySelector('ytlr-lyrics-container'); const its = old.cloneNode(true); its.style.display = ''; old.replaceWith(its); document.body.appendChild(document.createElement('video')).dispatchEvent(new Event('loadstart')); });
    await page.waitForTimeout(150);
    assert.equal(await classes(), '');
    // A song without them has the list, as soon as YouTube says so.
    await page.evaluate(() => { document.querySelector('ytlr-lyrics-container').remove(); location.hash = '#/watch?v=c&list=PL1'; });
    await page.waitForTimeout(150);
    assert.equal(await classes(), 'lyrics-come');
    await answer('c', false);
    await page.waitForTimeout(600);
    assert.equal(await classes(), 'has-queue');
  } finally {
    await browser.close();
  }
});

test('the player without video stays on the screen between songs, with the same button selected', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const item = (id) => ({ tileRenderer: { metadata: { tileMetadataRenderer: { title: { simpleText: 'Song ' + id } } },
      onSelectCommand: { watchEndpoint: { videoId: id, playlistId: 'PL1' } } } });
    // A stand-in for YouTube's player: OK clears it, and later it starts over at Play.
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body><style>ytlr-watch-page *{display:block;min-height:5px}.off{display:none}
      yt-button-container{position:absolute;width:20px;height:20px}</style><ytlr-watch-page><ytlr-watch-default class="zylon-focus">
      <ytlr-audio-player-overlay><ytlr-thumbnail-details></ytlr-thumbnail-details></ytlr-audio-player-overlay>
      <div><ytlr-watch-metadata><ytlr-video-title-tray><yt-formatted-string>Song a</yt-formatted-string></ytlr-video-title-tray></ytlr-watch-metadata></div>
      <ytlr-player-actions-container><div idomkey="skipPrevious"><yt-button-container style="left:0"></yt-button-container></div>
      <div idomkey="playPause"><yt-button-container style="left:40px"></yt-button-container></div>
      <div idomkey="skipNext"><yt-button-container style="left:80px"></yt-button-container></div></ytlr-player-actions-container>
      </ytlr-watch-default></ytlr-watch-page><script>
      const all = document.querySelectorAll('yt-button-container'); const box = document.querySelector('ytlr-player-actions-container'); let at = 1;
      const to = (n) => { at = n; all.forEach((b, i) => { b.className = i === n ? 'zylon-focus' : ''; }); }; to(1);
      document.addEventListener('keydown', (e) => { if (e.keyCode === 39) to(Math.min(at + 1, 2)); if (e.keyCode === 37) to(Math.max(at - 1, 0));
        if (e.keyCode === 13 && e.isTrusted) { to(-1); box.setAttribute('class', 'off'); location.hash = '#/watch?v=b&list=PL1';
          setTimeout(() => { box.setAttribute('class', ''); document.querySelector('ytlr-video-title-tray yt-formatted-string').textContent = 'Song b';
            to(1); }, 900); } });</script>` }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/watch?v=a&list=PL1');
    await page.evaluate((r) => JSON.parse(r), JSON.stringify({ responseContext: {}, currentVideoEndpoint: { watchEndpoint: { videoId: 'a', playlistId: 'PL1' } },
      contents: { singleColumnWatchNextResults: { pivot: { sectionListRenderer: { contents: [
        { shelfRenderer: { content: { horizontalListRenderer: { items: [item('a'), item('b')] } } } }] } } } } }));
    await page.waitForSelector('.has-queue');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await page.waitForSelector('#picture', { state: 'attached', timeout: 500 });
    await page.waitForFunction(() => document.querySelector('#picture ytlr-video-title-tray').textContent.trim() === 'Song b', null, { timeout: 500 });
    assert.equal(await page.evaluate(() => document.querySelectorAll('#picture .zylon-focus').length), 0);
    assert.equal(await page.textContent('#queue .playing b'), 'Song b');
    await page.waitForSelector('#picture', { state: 'detached', timeout: 4000 });
    assert.equal(await page.evaluate(() => at), 2, 'still on Next');
  } finally {
    await browser.close();
  }
});

test('the music goes on while you browse, with the next songs, and back in the player', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => {
      if (!/youtubei/.test(r.request().url())) return r.fulfill({ contentType: 'text/html', body: '<body></body>' });
      const { videoId } = JSON.parse(r.request().postData());
      asked.push([videoId, r.request().headers().authorization]);
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify(reply(videoId)) });
    });
    const asked = [];
    const songs = ['one', 'two', 'three', 'four'];
    const endpoint = (videoId) => ({ watchEndpoint: { videoId, playlistId: 'PL1' } });
    const reply = (id) => {
      const next = songs[songs.indexOf(id) + 1];
      return { responseContext: {}, currentVideoEndpoint: endpoint(id), contents: { singleColumnWatchNextResults: {
        autoplay: { autoplay: { sets: [Object.assign({ mode: 'NORMAL' }, next && { autoplayVideoRenderer: { autoplayEndpointRenderer: { endpoint: endpoint(next) } } })] } },
        pivot: { sectionListRenderer: { contents: [{ shelfRenderer: { content: { horizontalListRenderer: { items: songs.map((s) => ({ tileRenderer: {
          onSelectCommand: endpoint(s), metadata: { tileMetadataRenderer: { title: { simpleText: 'Song ' + s } } } } })) } } } }] } } } } };
    };
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/watch?v=one&list=PL1');
    await page.evaluate((first) => {
      window.calls = [];
      window.heard = [];
      window.state = 1;
      window.now = 5;
      let playing = 'one';
      const listeners = {};
      window.setState = (to) => { state = to; (listeners.onStateChange || []).forEach((l) => l(to)); };
      window.api = {
        addEventListener: (type, listener) => (listeners[type] = listeners[type] || []).push(listener),
        getPlayerState: () => state, getVideoData: () => ({ video_id: playing }), getCurrentTime: () => now, getDuration: () => 100,
        loadVideoByPlayerVars: (v) => { calls.push('load ' + v.video_id + ' ' + v.list + ' ' + v.start); playing = v.video_id; state = 1; },
        stopVideo: () => { calls.push('stop'); state = -1; }, pauseVideo: () => { calls.push('pause'); state = 2; },
        playVideo: () => { calls.push('play'); state = 1; }, seekTo: (t) => calls.push('seek ' + t), setInline: () => {}, mute: () => calls.push('mute'),
      };
      window.yt = {};
      yt.player = { instances: {} };
      yt.player.instances.createFromWebPlayerContextConfig = () => api;
      window.app = yt.player.instances.createFromWebPlayerContextConfig();
      ['onStateChange', 'videodatachange'].forEach((type) => app.addEventListener(type, (what) => heard.push(type + ' ' + what)));
      app.loadVideoByPlayerVars({ video_id: 'one', list: 'PL1', start: 30, oauth_token: 'x' });
      JSON.parse(first);
      const request = new XMLHttpRequest();
      request.open('POST', 'https://www.youtube.com/youtubei/v1/next?x=1');
      request.setRequestHeader('Authorization', 'mine');
      request.send('{"videoId":"one","playlistId":"PL1"}');
    }, JSON.stringify(reply('one')));
    const calls = () => page.evaluate(() => calls.splice(0));
    const bar = () => page.evaluate(() => { const b = document.getElementById('now-playing'); return b && b.offsetHeight ? b.children[1].textContent : null; });
    assert.deepEqual(await calls(), ['load one PL1 30']);

    // Going back, YouTube asks for the stop just before the page changes, and for a pause after.
    await page.evaluate(() => { app.stopVideo(); setTimeout(() => { location.hash = '#/browse?c=FEtopics_music'; setTimeout(() => app.pauseVideo(), 5); }, 15); });
    await page.waitForTimeout(700);
    assert.deepEqual(await calls(), []);
    assert.equal(await bar(), 'Song one');

    await page.evaluate(() => {
      app.loadVideoByPlayerVars({ video_id: 'preview', is_inline_playback_no_ad: '1' });
      app.setInline(true);
      app.mute();
      app.stopVideo();
      app.setInline(false);
    });
    assert.deepEqual(await calls(), [], 'previews leave the music alone');

    await page.evaluate(() => setState(0));
    await page.waitForTimeout(400);
    assert.deepEqual(await calls(), ['load two PL1 undefined']);
    assert.equal(await bar(), 'Song two');
    assert.deepEqual(asked, [['one', 'mine'], ['two', 'mine']], 'YouTube is asked what comes next');
    await page.evaluate(() => setState(0));
    await page.waitForTimeout(400);
    assert.deepEqual(await calls(), ['load three PL1 undefined']);

    // The next song is made ready the way it will be opened: with the same sign-in, and as one that follows.
    await page.evaluate(() => {
      window.prepared = [];
      document.body.insertAdjacentHTML('beforeend', '<div id="ytlr-player__player-container-player"></div>');
      document.getElementById('ytlr-player__player-container-player').preloadVideoByPlayerVars = (vars) => prepared.push(vars);
      now = 9;
    });
    await page.waitForFunction(() => prepared.length > 0, null, { timeout: 2000 });
    assert.deepEqual(await page.evaluate(() => { now = 5; return prepared; }), [{ video_id: 'four', list: 'PL1', oauth_token: 'x', autoplay: '1', autonav: '1' }]);

    // Which song a video is of can become known later. Then its own cover is shown.
    const cover = () => page.evaluate(() => /vi\/(.*?)\//.exec(document.querySelector('#now-playing > i').style.backgroundImage)[1]);
    assert.equal(await cover(), 'three');
    await page.evaluate(() => {
      const one = (id, type) => ({ playlistPanelVideoRenderer: {}, tileRenderer: { metadata: { tileMetadataRenderer: { title: { simpleText: 'Song three' } } }, onSelectCommand: { watchEndpoint: { videoId: id, playlistId: 'PL1',
        watchEndpointMusicSupportedConfigs: { watchEndpointMusicConfig: { musicVideoType: 'MUSIC_VIDEO_TYPE_' + type } } } } } });
      JSON.parse(JSON.stringify({ responseContext: {}, continuationContents: { horizontalListContinuation: { items: [
        { playlistPanelVideoWrapperRenderer: { primaryRenderer: one('three', 'OMV'), counterpart: [{ counterpartRenderer: one('three-song', 'ATV') }] } }] } } }));
    });
    await page.waitForTimeout(600);
    assert.equal(await cover(), 'three-song');
    await page.evaluate((r) => JSON.parse(r), JSON.stringify(reply('three')));

    const key = (code) => page.evaluate((c) => { const e = new Event('keydown', { bubbles: true }); e.keyCode = c; document.body.dispatchEvent(e); }, code);
    await key(19);
    await key(415);
    await key(412);
    assert.deepEqual(await calls(), ['pause', 'play', 'seek 0']);

    // It's in the menu, between the account and the first page. YouTube has two kinds of menu.
    // The screen is 1280 wide, so 1% is 12.8.
    const placed = async (html) => {
      await page.evaluate((inner) => {
        const box = document.getElementById('container') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'container' }));
        box.innerHTML = inner;
      }, html);
      await page.waitForTimeout(900);
      return page.evaluate(() => {
        const place = (one) => { const r = one.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), Math.round(r.width)]; };
        const entries = [...document.querySelectorAll('ytlr-guide-account-entry-renderer, ytlr-guide-entry-renderer')];
        const b = document.getElementById('now-playing');
        return { bar: place(b), entries: entries.map(place), name: b.className.trim(), names: getComputedStyle(b.children[1]).visibility };
      });
    };
    const entry = (name, focus, style = 'position:relative') => `<ytlr-guide-entry-renderer class="${focus}" style="display:block;height:52px;${style}">${name}</ytlr-guide-entry-renderer>`;
    const account = '<ytlr-guide-account-entry-renderer style="display:block;height:52px;position:relative">Me</ytlr-guide-account-entry-renderer>';
    const menu = (focus, inner) => `<ytlr-guide-response class="${focus}" style="display:block;position:absolute;left:0;top:42px;width:100px;height:600px">${inner}</ytlr-guide-response>`;
    // The entries are 36 pixels down in this one, or 10 when it's open.
    const list = (focus) => menu(focus, account + `<div><yt-virtual-list style="display:block;position:relative;height:500px;padding-top:${focus ? 10 : 36}px">
      ${entry('Home', focus)}${entry('Search', '')}</yt-virtual-list></div>`);
    const simple = (focus) => menu(focus, `<yt-focus-container style="display:block;position:relative;height:600px">
      ${entry('Home', focus)}${entry('Search', '')}${entry('Settings', '', 'position:absolute;bottom:10px')}</yt-focus-container>`);
    for (const [kind, isOpen, html] of [['list', false, list('')], ['list', true, list('zylon-focus')], ['simple', false, simple('')], ['simple', true, simple('zylon-focus')]]) {
      const { bar: [top, bottom, width], entries, name, names } = await placed(html);
      const what = kind + (isOpen ? ' open ' : ' closed ') + JSON.stringify([top, bottom, entries]);
      const at = kind === 'list' ? 1 : 0;
      assert.ok(!at || top >= entries[0][1], 'below the account: ' + what);
      assert.ok(bottom <= entries[at][0] && entries[at][0] - bottom < 12, 'above the first page: ' + what);
      assert.equal(name, '');
      assert.equal(names, isOpen ? 'visible' : 'hidden', 'its names come with the menu');
      assert.equal(width > 250, isOpen);
      if (!at) assert.equal(entries[2][0], 42 + 600 - 10 - 52, 'Settings stays');
    }
    assert.equal(await page.evaluate(() => document.querySelector('#now-playing circle + circle').getAttribute('stroke-dasharray')), '5.0 100');

    // The arrows go through it: Home, the button, Pause, and your account above it.
    await placed(list('zylon-focus'));
    await page.evaluate(() => {
      window.keys = [];
      document.addEventListener('keydown', (e) => keys.push(e.keyCode));
    });
    const inMenu = async (code) => { await key(code); return page.evaluate(() => [document.getElementById('now-playing').className.trim(), keys.splice(0).join()]); };
    const focusOn = (name) => page.evaluate((name) => document.querySelectorAll('ytlr-guide-response *').forEach((one) => one.classList.toggle('zylon-focus', one.nodeName === name)), name);
    assert.deepEqual(await inMenu(38), ['song', '']);
    assert.deepEqual(await inMenu(40), ['', ''], 'Down: back on Home');
    assert.deepEqual(await inMenu(40), ['', '40'], "and on, which is YouTube's");
    await inMenu(38);
    assert.deepEqual(await inMenu(39), ['pause', '']);
    assert.deepEqual(await inMenu(37), ['song', '']);
    assert.deepEqual(await inMenu(38), ['', '38'], 'Up: YouTube goes on to your account');
    await focusOn('YTLR-GUIDE-ACCOUNT-ENTRY-RENDERER');
    assert.deepEqual(await inMenu(38), ['', '38']);
    assert.deepEqual(await inMenu(40), ['song', ''], 'Down from your account');
    assert.deepEqual(await inMenu(40), ['', '40'], 'YouTube goes on to Home');
    await inMenu(40);
    await inMenu(39);
    assert.deepEqual(await inMenu(39), ['', '39'], 'Right of Pause is the page');
    await inMenu(40);
    await page.evaluate(() => document.querySelector('ytlr-guide-response').classList.remove('zylon-focus'));
    await page.waitForTimeout(50);
    assert.equal(await page.evaluate(() => document.getElementById('now-playing').className.trim()), '', 'not without the menu open');
    assert.deepEqual(await calls(), []);

    // Playlists and artists have no menu. There, Up from the top of the page selects it.
    // OK goes back, without starting the song again.
    assert.equal((await placed('')).name, 'alone');
    await page.evaluate(() => {
      document.body.insertAdjacentHTML('beforeend', '<ytlr-tile-renderer class="zylon-focus">A song</ytlr-tile-renderer>');
      heard.length = 0;
    });
    const selected = () => page.evaluate(() => document.getElementById('now-playing').className.trim());
    const up = async () => { await key(38); await page.waitForTimeout(450); };
    await up();
    assert.equal(await selected(), 'alone song');
    await key(39);
    assert.equal(await selected(), 'alone pause');
    await key(13);
    assert.deepEqual(await calls(), ['pause']);
    await page.evaluate(() => { const e = new Event('keyup', { bubbles: true }); e.keyCode = 13; document.body.dispatchEvent(e); });
    await key(415);
    await key(40);
    assert.equal(await selected(), 'alone', 'Down goes back to the page');
    await up();
    await calls();
    await key(13);
    assert.match(page.url(), /#\/watch\?v=three&list=PL1$/);
    await page.evaluate(() => app.loadVideoByPlayerVars({ video_id: 'three', list: 'PL1' }));
    await page.waitForTimeout(50);
    assert.deepEqual(await calls(), []);
    assert.deepEqual(await page.evaluate(() => heard), ['videodatachange dataloaded', 'onStateChange 1']);
    assert.equal(await bar(), null);

    // Anything that isn't leaving the player still stops it, and so does another song.
    await page.evaluate(() => app.stopVideo());
    await page.waitForTimeout(400);
    assert.deepEqual(await calls(), ['stop']);
    await page.evaluate(() => { app.loadVideoByPlayerVars({ video_id: 'four', list: 'PL1' }); location.hash = '#/browse?c=FEtopics_music'; app.stopVideo(); });
    await page.evaluate(() => setState(0));
    await page.waitForTimeout(400);
    assert.deepEqual(await calls(), ['load four PL1 undefined', 'stop'], 'the list has ended');
    assert.equal(await bar(), null);
  } finally {
    await browser.close();
  }
});

// With Premium, YouTube has a menu for the song, its lyrics and the video.
test('the song list button is only there with the list, also when YouTube\'s own menu changes the mode', async () => {
  const browser = await chromium.launch();
  try {
    const page = await openPlayer(browser, { songMode: 'VIDEO' });
    await page.evaluate(() => {
      window.signal = (name) => ({ signalAction: { signal: name } });
      const item = (displayId, text, commands) => ({ compactLinkRenderer: {
        displayId, title: { simpleText: text }, serviceEndpoint: { commandExecutorCommand: { commands } }
      } });
      window.openSong = (id, other, isVideo, lines) => {
        const go = { watchEndpoint: { videoId: other, playlistId: 'PL' } };
        const items = [
          item('audio', 'Song', isVideo ? [signal('LYRICS_OFF'), go] : [signal('LYRICS_OFF'), signal('AUDIO_MODE')]),
          item('lyrics', 'Lyrics', isVideo ? [signal('LYRICS_ON'), go] : [signal('LYRICS_ON'), signal('AUDIO_MODE')]),
          item('video', 'Video', isVideo ? [signal('LYRICS_OFF'), signal('VIDEO_MODE')] : [signal('LYRICS_OFF'), go])
        ];
        window.details = { videoId: id, musicVideoType: 'MUSIC_VIDEO_TYPE_' + (isVideo ? 'OMV' : 'ATV') };
        play(video(id), [song(id), song('next')], null, { musicWatchMetadataRenderer: {
          title: { simpleText: 'A' }, lyricContentRenderer: lines && { musicLyricContentRenderer: { timedLyricLines: lines } }
        } }, [{ type: 'TRANSPORT_CONTROLS_BUTTON_TYPE_MUSIC_DISPLAY', button: { buttonRenderer: { navigationEndpoint: { openPopupAction: { popup: {
          overlayPanelItemListRenderer: { items } } } } } } }]);
      };
      window.menuItems = () => last.transportControls.transportControlsRenderer.settingActions[0].button.buttonRenderer
        .navigationEndpoint.openPopupAction.popup.overlayPanelItemListRenderer.items.map((one) => one.compactLinkRenderer);
      // YouTube copies the commands when the menu opens, all of them.
      window.openMenu = (selected) => {
        const list = window.menuItems();
        window.steps = list.map((one) => JSON.parse(JSON.stringify(one.serviceEndpoint.commandExecutorCommand.commands)));
        const old = document.getElementById('menu');
        if (old) old.remove();
        const menu = document.createElement('div');
        menu.id = 'menu';
        // An icon first, and another line that has the other names in it.
        menu.innerHTML = list.map((one) => '<ytlr-compact-link-renderer' + (one.displayId === selected ? ' class="zylon-focus"' : '') +
          '><i>\u0103</i><b>' + one.title.simpleText + '</b><small>Song, Lyrics, Video</small></ytlr-compact-link-renderer>').join('');
        document.body.appendChild(menu);
        return window.steps[list.findIndex((one) => one.displayId === selected)]
          .map((one) => (one.signalAction ? one.signalAction.signal : one.watchEndpoint.videoId)).join();
      };
      window.closeTheMenu = () => document.getElementById('menu').remove();
      addEventListener('keydown', (event) => { if (event.keyCode === 27 && document.getElementById('menu')) closeTheMenu(); });
    });
    const has = () => page.evaluate(() => buttons().some((one) => one.type === 'LIST'));
    const mode = () => page.evaluate(() => localStorage.getItem('songMode'));
    const choose = async (name) => {
      const steps = await page.evaluate((name) => openMenu(name), name);
      await page.keyboard.press('Enter');
      return steps;
    };
    const lines = [{ lyricLine: { simpleText: 'La' }, startTimeOffsetMs: '0', endTimeOffsetMs: '900' }];

    // Opening the menu on a video changes nothing by itself.
    await page.evaluate(() => { openSong('v', 's', true); });
    assert.equal(await has(), false);
    await page.evaluate(() => { openMenu('video'); closeTheMenu(); });
    assert.equal(await mode(), 'VIDEO');
    // The song of a video is the same video, covered: nothing loads. And the menu closes.
    assert.equal(await choose('audio'), 'LYRICS_OFF,LYRICS_OFF,AUDIO_MODE');
    assert.equal(await mode(), 'AUDIO');
    assert.equal(await has(), true);
    await page.waitForFunction(() => !document.getElementById('menu'), null, { timeout: 2000 });
    assert.equal(await choose('video'), 'LYRICS_OFF,VIDEO_MODE,LYRICS_OFF,VIDEO_MODE');
    assert.equal(await mode(), 'VIDEO');
    assert.equal(await has(), false);
    await page.waitForFunction(() => !document.getElementById('menu'), null, { timeout: 2000 });
    // The lyrics come with the song.
    assert.equal(await choose('lyrics'), 'LYRICS_ON,s');
    await page.evaluate((lines) => { closeTheMenu(); openSong('s', 'v', false, lines); }, lines);
    assert.equal(await mode(), 'AUDIO');
    assert.equal(await has(), false, 'no song list button with the lyrics');
    // The next song without lyrics has the list, and the button.
    await page.evaluate(() => { openSong('s2', 'v2', false); });
    assert.equal(await has(), true);
    await page.evaluate((lines) => { openSong('s', 'v', false, lines); }, lines);
    assert.equal(await has(), false);
    assert.equal(await choose('audio'), 'LYRICS_OFF,AUDIO_MODE');
    assert.equal(await has(), true);
    await page.evaluate(() => closeTheMenu());
    // The video of a song is another one.
    assert.equal(await choose('video'), 'LYRICS_OFF,v');
    assert.equal(await mode(), 'VIDEO');
    await page.evaluate(() => { closeTheMenu(); openSong('v', 's', true); });
    assert.equal(await has(), false);
  } finally {
    await browser.close();
  }
});

test('the selected tile beside the menu is shown whole, with the line around it', async () => {
  const browser = await chromium.launch();
  try {
    for (const dir of ['ltr', 'rtl']) {
      for (const chrome of [132, 68]) {
        const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, userAgent: `Mozilla/5.0 (Web0S; Linux/SmartTV) Chrome/${chrome}.0.0.0 Safari/537.36` });
        await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: `<body dir="${dir}" style="margin:0"><div id="container">
          <div id="list" style="position:absolute;top:200px;left:200px;width:1500px;height:400px;overflow:hidden">
          ${[0, 1].map((i) => `<ytlr-tile-renderer style="position:absolute;top:50px;${dir === 'rtl' ? 'right' : 'left'}:${i * 564}px;width:528px;height:300px;display:block">
            <ytlr-tile-header-renderer style="position:relative;display:block;width:528px;height:297px"></ytlr-tile-header-renderer></ytlr-tile-renderer>`).join('')}
          </div></div>` }));
        await addUserScript(page);
        await page.goto('https://www.youtube.com/tv#/browse?c=FEmusic_library');
        for (const i of [0, 1, 0]) {
          await page.evaluate((i) => document.querySelectorAll('ytlr-tile-renderer').forEach((one, at) => one.classList.toggle('zylon-focus', at === i)), i);
          await page.waitForTimeout(900);
          const [near, width, gap] = await page.evaluate((rtl) => {
            const list = document.getElementById('list').getBoundingClientRect();
            const all = [...document.querySelectorAll('ytlr-tile-renderer')];
            const on = all.findIndex((one) => one.classList.contains('zylon-focus'));
            const box = all[on].firstElementChild.getBoundingClientRect();
            const other = all[1 - on].firstElementChild.getBoundingClientRect();
            return [rtl ? list.right - box.right : box.left - list.left, box.width, Math.max(box.left - other.right, other.left - box.right)];
          }, dir === 'rtl');
          // The line around it is .47vw: 9 pixels.
          assert.ok(near >= (i ? 500 : 8.5), `${dir} ${chrome} ${i}: cut off at ${near}`);
          assert.ok(gap > 9, `${dir} ${chrome} ${i}: over the next one, ${gap}`);
          assert.equal(width > 530, await page.evaluate(() => document.documentElement.classList.contains('is-lively')), 'it still grows with animations');
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});

test('animations are asked for, except on older TVs', async () => {
  const browser = await chromium.launch();
  try {
    const opened = async (chrome, chosen) => {
      const context = await browser.newContext({ userAgent: `Mozilla/5.0 (Web0S; Linux/SmartTV) Chrome/${chrome}.0.0.0 Safari/537.36` });
      const page = await context.newPage();
      await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: '<script>window.first = location.href</script>' }));
      await page.addInitScript((mode) => { if (mode) localStorage.setItem('animations', mode); }, chosen);
      await addUserScript(page);
      await page.goto('https://www.youtube.com/tv?a=1#/browse?c=FEtopics_music');
      const kept = await page.evaluate(() => {
        const age = (reply) => JSON.parse(JSON.stringify(Object.assign({ responseContext: { maxAgeSeconds: 60 } }, reply))).responseContext.maxAgeSeconds;
        return [age({ contents: {} }), age({ contents: { twoColumnRenderer: {} } }), age({ contents: { singleColumnWatchNextResults: {} } })];
      });
      assert.deepEqual(kept, [60, undefined, undefined], 'songs and playlists are always asked for again');
      const url = await page.evaluate(() => window.first);
      await context.close();
      return url;
    };
    const plain = 'https://www.youtube.com/tv?a=1#/browse?c=FEtopics_music';
    const animated = 'https://www.youtube.com/tv?a=1&env_forceFullAnimation=true#/browse?c=FEtopics_music';
    assert.equal(await opened(132), animated, "before YouTube's own script");
    assert.equal(await opened(68), plain);
    assert.equal(await opened(132, '0'), animated, 'whatever an older version of the app had chosen');
  } finally {
    await browser.close();
  }
});

test("searching uses the TV's own keyboard instead of YouTube's", async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }));
    await addUserScript(page);
    await page.goto('https://www.youtube.com/tv#/browse?c=FEtopics_music');
    await page.evaluate(() => {
      document.body.innerHTML = `<ytlr-search-text-box><ytlr-text-box style="display:block;position:fixed;left:100px;top:40px;width:600px;height:48px">Search</ytlr-text-box></ytlr-search-text-box>
        <ytlr-search-suggestions><div tabindex="-1">adele</div></ytlr-search-suggestions>
        <ytlr-search-keyboard style="display:block"><yt-keyboard-key tabindex="-1" class="zylon-focus">A</yt-keyboard-key></ytlr-search-keyboard>`;
      window.heard = [];
      window.addEventListener('keydown', (e) => heard.push(e.keyCode));
      location.hash = '#/search?';
    });
    const state = () => page.evaluate(() => [document.activeElement.id, location.hash, heard.splice(0).join()]);
    await page.waitForFunction(() => document.activeElement.id === 'search-field', null, { timeout: 2000 });
    assert.deepEqual(await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return [r.left, r.top, r.width]; }), [100, 40, 600]);
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('ytlr-search-keyboard')).opacity), '0');
    // YouTube moving its focus, as when suggestions arrive, doesn't close the keyboard.
    await page.evaluate(() => document.querySelector('yt-keyboard-key').focus());
    await page.waitForTimeout(450);
    await page.keyboard.type('blåbær & co');
    assert.deepEqual(await state(), ['search-field', '#/search?', ''], "YouTube doesn't hear the letters");
    await page.keyboard.press('Enter');
    assert.deepEqual(await state(), ['', '#/search?q=' + encodeURIComponent('blåbær & co'), '']);

    // OK on the field opens it again, with the words. Back closes it, and only that.
    const press = (code) => page.evaluate((c) => ['keydown', 'keyup'].forEach((t) => {
      const e = new Event(t, { bubbles: true, cancelable: true });
      e.keyCode = c;
      document.activeElement.dispatchEvent(e);
    }), code);
    await press(13);
    assert.deepEqual(await page.evaluate(() => [document.activeElement.value, heard.length]), ['blåbær & co', 0]);
    await press(461);
    assert.deepEqual(await state(), ['', '#/search?q=' + encodeURIComponent('blåbær & co'), '']);
    await press(461);
    assert.equal((await state())[2], '461', 'the next one is for YouTube');
    // The same when the TV says its keyboard has closed.
    await press(13);
    await page.evaluate(() => document.dispatchEvent(new CustomEvent('keyboardStateVisibilityChange', { detail: { visibility: false } })));
    await page.waitForTimeout(600);
    assert.equal((await state())[0], '');
    await page.click('ytlr-text-box');
    assert.equal((await state())[0], 'search-field', 'with the pointer, too');
  } finally {
    await browser.close();
  }
});
