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
  const browse = (id) => ({ guideEntryRenderer: { navigationEndpoint: { browseEndpoint: { browseId: id } } } });
  const search = { guideEntryRenderer: { navigationEndpoint: { searchEndpoint: { query: '' } } } };
  const guide = (items, icon) => JSON.stringify({
    items: [{ guideSectionRenderer: { items } }],
    topbar: { guideSectionRenderer: { items: [{ guideEntryRenderer: { icon: { iconType: icon } } }] } },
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

    assert.deepEqual(await ids(guide(all, 'SIGN_IN')),
      ['FEtopics_music', 'search', 'FEmusic_chart_top', 'FEmusic_chart_trending'], 'one Top 100 if the country is unknown');
    await page.evaluate(() => JSON.stringify({ context: { client: { gl: 'SE' } } }));
    const charts = ['FEmusic_chart_top', 'FEmusic_chart_trending', 'FEmusic_chart_global'];
    await page.waitForTimeout(100);
    assert.equal(page.url(), 'https://www.youtube.com/tv', 'the sign-in screen is left alone');
    assert.deepEqual(await ids(guide(all, 'ACCOUNT_CIRCLE')),
      ['FEtopics_music', 'search', ...charts, 'FEmusic_my_playlists', 'FEmusic_my_albums',
        'FEmusic_my_songs', 'FEmusic_my_recent', 'FEmusic_my_library']);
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

test('charts are requested for the country and shown as a normal page', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route(/^https:/, (r) => r.fulfill({ contentType: 'text/html', body: 'tv page' }));
    await page.addInitScript({ path: path.join(__dirname, '../app/webOSUserScripts/userScript.js') });
    await page.goto('https://www.youtube.com/tv');
    const asked = (browseId, gl) => page.evaluate((b) => /"browseId":"([^"]*)"/.exec(JSON.stringify(b))[1],
      { context: { client: { gl } }, browseId });
    assert.equal(await asked('FEmusic_chart_top', 'SE'), 'VLPL4fGSI1pDJn7S_JFSuBHol2RH9WphaqzS');
    assert.equal(await asked('FEmusic_chart_trending', 'SE'), 'VLPL4fGSI1pDJn7OJO4mu2uckgIkw825l8DS');
    assert.equal(await asked('FEmusic_my_playlists', 'SE'), 'FEmusic_liked_playlists');
    assert.equal(await asked('FEmusic_chart_global', 'SE'), 'VLPL4fGSI1pDJn6puJdseH2Rt9sMvt9E2M4i');

    const read = (reply) => page.evaluate((r) => JSON.stringify(JSON.parse(r)), JSON.stringify({ responseContext: {}, ...reply })).then(JSON.parse);
    const tiles = (playlistId, style) => [{ tileRenderer: { style, onSelectCommand: { watchEndpoint: { playlistId } } } }];
    const playlist = (id) => ({ contents: { tvBrowseRenderer: { content: { tvSurfaceContentRenderer: { content: { twoColumnRenderer: {
      leftColumn: { entityMetadataRenderer: { title: { simpleText: 'Top' } } },
      rightColumn: { playlistVideoListRenderer: { playlistId: id, contents: tiles(id, 'LIST'), continuations: [1] } },
    } } } } } } });
    const content = (r) => r.contents.tvBrowseRenderer.content.tvSurfaceContentRenderer.content;
    const id = 'PL4fGSI1pDJn7S_JFSuBHol2RH9WphaqzS';
    const row = content(await read(playlist(id))).sectionListRenderer.contents[0].shelfRenderer.content.horizontalListRenderer;
    assert.deepEqual(row, { items: tiles(id, 'TILE_STYLE_YTLR_DEFAULT'), continuations: [1] });
    assert.ok(content(await read(playlist('PLmine'))).twoColumnRenderer, 'other playlists keep their page');

    const more = (pl) => read({ continuationContents: { playlistVideoListContinuation: { contents: tiles(pl, 'LIST') } } });
    assert.deepEqual((await more(id)).continuationContents,
      { horizontalListContinuation: { items: tiles(id, 'TILE_STYLE_YTLR_DEFAULT') } });
    assert.ok((await more('PLmine')).continuationContents.playlistVideoListContinuation);
  } finally {
    await browser.close();
  }
});
