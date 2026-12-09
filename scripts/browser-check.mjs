import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const base = process.env.TEST_URL || 'http://127.0.0.1:4321';
const fail = (m) => { throw Error(m); };
try {
  await page.goto(base, { waitUntil: 'networkidle' });
  if (!await page.getByRole('heading', { name: /Selected work/ }).count()) fail('Home heading missing');
  // Carousel: one visible slide, thumbs and arrows move it
  const visible = () => page.locator('.slide:not([hidden])').getAttribute('id');
  const first = await visible();
  await page.getByRole('button', { name: 'Next project' }).click();
  if (await visible() === first) fail('Carousel next failed');
  await page.getByRole('tab').nth(3).click();
  if (await visible() !== 'slide-buyback-simulator') fail('Carousel thumbnail failed');
  await page.getByRole('tab').nth(3).press('ArrowRight');
  if (await visible() !== 'slide-transaction-review') fail('Carousel keyboard wrap failed');
  await page.screenshot({ path: 'site-check.png' });
  // Theme and palette
  const before = await page.locator('html').getAttribute('data-theme');
  await page.getByRole('button', { name: /light and dark/ }).click();
  if (await page.locator('html').getAttribute('data-theme') === before) fail('Theme toggle failed');
  await page.getByRole('button', { name: 'Graphite' }).click();
  if (await page.locator('html').getAttribute('data-palette') !== 'graphite') fail('Palette switch failed');
  await page.reload();
  if (await page.locator('html').getAttribute('data-palette') !== 'graphite') fail('Palette not persisted');
  // Catalogue filter and case study
  await page.goto(base + '/projects/');
  await page.getByRole('button', { name: 'Market Analytics' }).click();
  if (await page.locator('.project-item:visible').count() !== 1) fail('Project filter failed');
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await page.getByRole('button', { name: 'Open-source contribution', exact: true }).click();
  if (await page.locator('.project-item:visible').count() !== 2) fail('Availability filter failed');
  await page.goto(base + '/projects/');
  await page.getByRole('link', { name: 'Case study' }).nth(3).click();
  if (!page.url().includes('/projects/buyback-simulator/')) fail('Case study navigation failed');
  // No sideways scroll on phones
  for (const w of [360, 375, 412]) {
    await page.setViewportSize({ width: w, height: 800 });
    for (const path of ['/', '/projects/', '/projects/permissions-explorer/', '/about/']) {
      await page.goto(base + path);
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) fail(`Horizontal overflow at ${w}px on ${path}`);
    }
  }
  console.log('PASS home, carousel, theme, palette, filters, case study navigation and mobile overflow (360/375/412)');
} finally { await browser.close(); }
