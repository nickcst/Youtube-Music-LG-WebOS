// Renders the app icons (an original equaliser mark) to app/*.png.
const { chromium } = require('playwright');
const path = require('path');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 130" width="100%" height="100%">
<rect width="130" height="130" rx="26" fill="#14323c"/>
<g fill="#ffb84d"><rect x="27" y="56" width="13" height="40" rx="6.5"/>
<rect x="48" y="34" width="13" height="62" rx="6.5"/>
<rect x="69" y="47" width="13" height="49" rx="6.5"/>
<rect x="90" y="68" width="13" height="28" rx="6.5"/></g></svg>`;

(async () => {
  const browser = await chromium.launch();
  for (const [name, size] of [['icon.png', 80], ['largeIcon.png', 130]]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<style>*{margin:0}svg{display:block}</style>${svg}`);
    await page.screenshot({ path: path.join(__dirname, '../app', name), omitBackground: true });
  }
  await browser.close();
})();
