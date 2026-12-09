// Captures screenshots of PUBLIC application pages into public/previews/.
// Only list pages that anyone can open without signing in. Check every image
// by eye before committing: no addresses, keys, private names or personal data.
// Usage: node scripts/capture-previews.mjs [slug]
import { chromium } from 'playwright';

const targets = {
  'funds-map': 'https://jktranslator.github.io/dydx-funds-map/',
  'permissions-explorer': 'https://jktranslator.github.io/cow-permissions/',
  'buyback-simulator': 'https://jktranslator.github.io/dydx-buyback-live/',
};

const only = process.argv[2];
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
});
try {
  for (const [slug, url] of Object.entries(targets)) {
    if (only && only !== slug) continue;
    for (const scheme of ['dark']) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
      await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForTimeout(2500);
      const path = `public/previews/${slug}.jpg`;
      await page.screenshot({ path, type: 'jpeg', quality: 78 });
      console.log('saved', path);
      await page.close();
    }
  }
} finally {
  await browser.close();
}
