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

    assert.deepEqual(await ids(guide(all, 'SIGN_IN')), ['FEtopics_music', 'search', 'FElibrary']);
    await page.waitForTimeout(100);
    assert.equal(page.url(), 'https://www.youtube.com/tv', 'the sign-in screen is left alone');
    await ids(guide(all, 'ACCOUNT_CIRCLE'));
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
    assert.equal((await read()).length, 3, 'other pages are not filtered');
  } finally {
    await browser.close();
  }
});
