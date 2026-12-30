// Runs the real launcher from file:// in Chromium with the network mocked.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { chromium } = require('playwright');

const page$ = 'file://' + path.join(__dirname, '../app/index.html');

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
    await page.addInitScript({ path: path.join(__dirname, '../app/webOSUserScripts/userScript.js') });
    await page.goto('https://www.youtube.com/tv');
    const ids = (json) => page.evaluate((j) => JSON.parse(j).items[0].guideSectionRenderer.items
      .map((i) => (i.guideEntryRenderer.navigationEndpoint.browseEndpoint || { browseId: 'search' }).browseId), json);
    const all = [search, browse('FEtopics'), browse('FElibrary'), browse('FEtopics_music'), browse('FEtopics_gaming')];

    const full = ['FEtopics_music', 'search', 'FEmusic_my_charts', 'FEmusic_my_podcasts', 'FEmusic_my_library', 'FEmusic_my_songs'];
    assert.deepEqual(await ids(guide(all, 'SIGN_IN')), full);
    await ids(guide(all, null, '0'));
    await page.waitForTimeout(100);
    assert.equal(page.url(), 'https://www.youtube.com/tv', 'the sign-in screen is left alone');
    const charts = await page.evaluate((j) => JSON.parse(j).items[0].guideSectionRenderer.items[2].guideEntryRenderer, guide(all, 'SIGN_IN'));
    assert.deepEqual([charts.title, charts.label], [{ runs: [{ text: 'Charts' }] }, 'Charts'], "names use YouTube's own format");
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
    await page.addInitScript({ path: path.join(__dirname, '../app/webOSUserScripts/userScript.js') });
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
    await page.addInitScript({ path: path.join(__dirname, '../app/webOSUserScripts/userScript.js') });
    await page.goto('https://www.youtube.com/tv#/browse?c=FEtopics_music');
    const read = (reply) => page.evaluate((r) => JSON.parse(r), JSON.stringify({ responseContext: {}, ...reply }));
    const shelf = (items, type) => ({ shelfRenderer: { tvhtml5ShelfRendererType: type, content: { horizontalListRenderer: { items } } } });
    const tile = (id, playlistId) => ({ tileRenderer: { onSelectCommand: { watchEndpoint: { videoId: id, playlistId } } } });
    const short = { tileRenderer: { onSelectCommand: { reelWatchEndpoint: {} } } };
    const other = { somethingElse: {} };

    const browse = await read({ contents: { a: { contents: [
      shelf([tile('1'), short]), shelf([short]), shelf([tile('2')], 'TVHTML5_SHELF_RENDERER_TYPE_SHORTS'), shelf([]), other,
    ] } } });
    assert.deepEqual(browse.contents.a.contents, JSON.parse(JSON.stringify([shelf([tile('1')]), shelf([]), other])));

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
    await page.addInitScript({ path: path.join(__dirname, '../app/webOSUserScripts/userScript.js') });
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
    await page.addInitScript({ path: path.join(__dirname, '../app/webOSUserScripts/userScript.js') });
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

test('names follow the TV language, with English as the fallback', async () => {
  const browser = await chromium.launch();
  const menuName = async (locale) => {
    const page = await browser.newPage({ locale });
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: 'tv page' }));
    await page.addInitScript({ path: path.join(__dirname, '../app/webOSUserScripts/userScript.js') });
    await page.goto('https://www.youtube.com/tv');
    const name = await page.evaluate((j) => JSON.parse(j).items[0].guideSectionRenderer.items[1].guideEntryRenderer.formattedTitle.simpleText,
      JSON.stringify({ topbar: {}, items: [{ guideSectionRenderer: { items: [{ guideEntryRenderer: {
        navigationEndpoint: { browseEndpoint: { browseId: 'FEtopics_music' } }, formattedTitle: { simpleText: 'Musikk' } } }] } }] }));
    await page.close();
    return name;
  };
  try {
    const expected = { 'nb-NO': 'Topplister', nn: 'Topplister', 'de-AT': 'Charts', 'fr-CA': 'Classements',
      'zh-TW': '排行榜', 'ja-JP': 'チャート', 'is-IS': 'Charts' };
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
    assert.deepEqual(count('webOSUserScripts/userScript.js', 13), count('text.js', 3));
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
      <ytlr-setting-boolean-renderer><p></p><ytlr-settings-toggle-button>On</ytlr-settings-toggle-button>
      <ytlr-settings-toggle-button>Off</ytlr-settings-toggle-button></ytlr-setting-boolean-renderer>` }));
    await page.route(/ytimg/, (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>' }));
    await page.addInitScript({ path: path.join(__dirname, '../app/webOSUserScripts/userScript.js') });
    await page.goto('https://www.youtube.com/tv');
    const shows = (n) => page.waitForFunction((i) => {
      return !!document.querySelector('#cover-background') &&
        [...document.querySelectorAll('style')].some((s) => s.textContent.includes(`/${i}.svg`));
    }, n, { timeout: 5000 });
    const state = () => page.evaluate(() => {
      const reply = { responseContext: {}, items: [{ settingCategoryCollectionRenderer: { items: [{ other: 1 }] } }] };
      const items = JSON.parse(JSON.stringify(reply)).items[0].settingCategoryCollectionRenderer.items;
      return [items.length, items[0].settingBooleanRenderer.title.simpleText, items[0].settingBooleanRenderer.enabled,
        !!document.getElementById('cover-background') && getComputedStyle(document.getElementById('cover-background')).display === 'block'];
    });
    const press = (at, title) => page.evaluate(([i, t]) => {
      document.querySelector('p').textContent = t;
      document.querySelectorAll('ytlr-settings-toggle-button').forEach((b, n) => { b.className = n === i ? 'zylon-focus' : ''; });
      const event = new Event('keydown', { bubbles: true });
      event.keyCode = 13;
      document.body.dispatchEvent(event);
    }, [at, title]);
    const off = [2, 'Liquid Glass', false, false];
    const on = [2, 'Liquid Glass', true, true];
    assert.deepEqual(await state(), off);
    await press(0, 'Autoplay');
    assert.deepEqual(await state(), off, 'other switches do not change it');
    await press(0, 'Liquid Glass');
    await shows(1);
    assert.deepEqual(await state(), on);
    await page.evaluate(() => { document.querySelectorAll('i')[1].className = 'zylon-focus'; document.querySelectorAll('i')[1].innerHTML = '<b style="display:block;width:200px;height:200px;background-image:url(https://i.ytimg.com/2.svg)"></b>'; });
    await shows(2);
    await page.reload();
    await shows(1);
    assert.deepEqual(await state(), on, 'remembered');
    await page.evaluate(() => { document.body.className = 'WEB_PAGE_TYPE_WATCH'; });
    assert.equal((await state())[3], false, 'nothing covers the video');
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
    assert.deepEqual(player, ['rgba(0, 0, 0, 0)', 'rgba(24, 24, 30, 0.68)', 'rgba(255, 255, 255, 0.94)'],
      'no boxes behind text, and buttons that show on a white video');
    await page.evaluate(() => { document.body.className = ''; document.querySelector('p').textContent = 'Liquid Glass'; });
    await page.click('ytlr-settings-toggle-button:last-child');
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

test('YouTube is not told that the page is hidden while something plays', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body: '<body><video></video></body>' }));
    await page.addInitScript(() => {
      window.off = false;
      Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => window.off });
    });
    await page.addInitScript({ path: path.join(__dirname, '../app/webOSUserScripts/userScript.js') });
    await page.goto('https://www.youtube.com/tv');
    const leaveAndReturn = (type, playing) => page.evaluate(async ([name, on]) => {
      document.body.className = name;
      Object.defineProperty(document.querySelector('video'), 'paused', { configurable: true, value: !on });
      const seen = [];
      const listen = () => seen.push(document.visibilityState);
      document.addEventListener('visibilitychange', listen);
      for (const off of [true, false]) {
        window.off = off;
        document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
        if (off) seen.push(document.hidden);
        await new Promise((r) => setTimeout(r, 20));
      }
      document.removeEventListener('visibilitychange', listen);
      return seen;
    }, [type, playing]);
    assert.deepEqual(await leaveAndReturn('WEB_PAGE_TYPE_WATCH', true), [false]);
    assert.deepEqual(await leaveAndReturn('WEB_PAGE_TYPE_WATCH', false), ['hidden', true, 'visible']);
    assert.deepEqual(await leaveAndReturn('WEB_PAGE_TYPE_BROWSE', true), ['hidden', true, 'visible']);
  } finally {
    await browser.close();
  }
});
