// Optional development utility. The hand-in and the game have no dependencies.
const { chromium } = require('playwright');
const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');

async function capture() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  try {
    const page = await browser.newPage({
      offline: true,
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
    });
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    const body = readFileSync(join(__dirname, 'game/index.html'));
    // Respond to the document navigation from memory. No listening server.
    const base = 'http://localhost/index.html';
    await page.route('**/*', (route) => {
      const req = route.request();
      if (req.isNavigationRequest() && req.url().startsWith(base + '?'))
        return route.fulfill({ body, contentType: 'text/html; charset=utf-8' });
      errors.push(req.url());
      return route.abort();
    });
    for (const { name, query } of require('./shots.json')) {
      await page.goto(base + query);
      assert.deepEqual(errors, []);
      const canvas = page.locator('canvas');
      const jpg = (quality) => canvas.screenshot({ type: 'jpeg', quality });
      let quality = 92,
        bytes = await jpg(quality);
      while (bytes.length >= 254000 && quality > 60) bytes = await jpg(--quality);
      assert.ok(bytes.length < 256000);
      assert.ok(bytes.length > 10000);
      assert.deepEqual(errors, []);
      writeFileSync(join(__dirname, 'screenshots', name), bytes);
      console.log(name, bytes.length, 'bytes, quality', quality);
    }
  } finally {
    await browser.close();
  }
}
capture().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
