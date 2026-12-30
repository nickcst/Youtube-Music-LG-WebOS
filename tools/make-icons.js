// Crops the round mark out of assets/logo.png and writes app/*.png.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const src = 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'assets/logo.png')).toString('base64');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [name, size] of [['logo80.png', 80], ['logo130.png', 130]]) {
    const { url, box } = await page.evaluate(async ({ src, size }) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      let g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      // The mark is the only red in the logo: use the bounds of its red pixels.
      let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        if (d[i + 3] > 200 && d[i] > 200 && d[i + 1] < 60 && d[i + 2] < 60) {
          x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1);
          y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
        }
      }
      c.width = c.height = size;
      g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      // Clip to the circle so the corners stay transparent.
      g.beginPath();
      g.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
      g.clip();
      g.drawImage(img, x0, y0, x1 - x0, y1 - y0, 0, 0, size, size);
      return { url: c.toDataURL('image/png'), box: [x0, y0, x1, y1] };
    }, { src, size });
    fs.writeFileSync(path.join(root, 'app', name), Buffer.from(url.split(',')[1], 'base64'));
    console.log(name, 'from', box.join(','));
  }
  await browser.close();
})();
