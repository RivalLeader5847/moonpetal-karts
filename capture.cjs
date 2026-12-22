// Offline Playwright capture. Set CHROME_PATH to use a system Chrome installation.
const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url')
const { mkdirSync, writeFileSync } = require('node:fs')
async function capture() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, offline: true })
    mkdirSync('screenshots', { recursive: true })
    for (const { name, query } of require('./shots.json')) {
      await page.goto(pathToFileURL('game/index.html').href + query)
      await page.waitForFunction(() => window.shotReady, null, { timeout: 5000 })
      for (let quality = 94; quality >= 60; quality -= 2) {
        const data = await page.screenshot({ type: 'jpeg', quality })
        if (data.length < 256000) {
          writeFileSync('screenshots/' + name, data)
          console.log(name, data.length)
          break
        }
        if (quality === 60) throw Error(name + ' exceeds size limit')
      }
    }
  } finally {
    await browser.close()
  }
}
capture().catch(error => { console.error(error); process.exitCode = 1 })
