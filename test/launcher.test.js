// Runs the real launcher from file:// in Chromium with the network mocked.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { chromium } = require('playwright');

const page$ = 'file://' + path.join(__dirname, '../app/index.html');

test('shows retry while offline, then opens the TV page', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    let online = false;
    await page.route(/^https:/, (r) => {
      if (!online) return r.abort();
      if (r.request().url().includes('favicon')) {
        return r.fulfill({ path: path.join(__dirname, '../app/icon.png') });
      }
      return r.fulfill({ contentType: 'text/html', body: 'tv page' });
    });
    await page.goto(page$);
    await page.waitForSelector('#error', { state: 'visible' });
    assert.equal(await page.evaluate(() => document.activeElement.id), 'retry');
    online = true;
    await page.keyboard.press('Enter');
    await page.waitForURL('https://www.youtube.com/tv#/browse?c=FEtopics_music');
    assert.equal(await page.textContent('body'), 'tv page');
  } finally {
    await browser.close();
  }
});
