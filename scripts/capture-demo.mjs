// Captures the funds-dashboard mockup (public/demo/funds-dashboard) into public/previews.
// Run against a local preview:  npm run build && npx astro preview --port 4329
//   node scripts/capture-demo.mjs http://localhost:4329
import { chromium } from 'playwright';
import { execFileSync } from 'child_process';
import { mkdirSync, rmSync } from 'fs';
import path from 'path';

const base = (process.argv[2] || 'http://localhost:4329') + '/demo/funds-dashboard/';
const tmp = path.resolve('.capture-tmp');
mkdirSync(tmp, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
const p = await b.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 1.5 });
await p.addInitScript(() => { try { localStorage.setItem('theme', 'light'); } catch (e) {} });
await p.goto(base, { waitUntil: 'networkidle' });
await p.addStyleTag({ content: '.site,.bar{position:static!important} .sidenav{display:none!important} .layout{grid-template-columns:minmax(0,1fr)!important} details.why{display:none!important}' });
const shots = [];
async function shot(name, locator, hideCss = '') {
  const tag = hideCss ? await p.addStyleTag({ content: hideCss }) : null;
  await p.waitForTimeout(150);
  await p.locator(locator).screenshot({ path: path.join(tmp, name + '.png') });
  if (tag) await tag.evaluate((n) => n.remove());
  shots.push(name);
}
await p.setViewportSize({ width: 1200, height: 750 });
await p.screenshot({ path: path.join(tmp, 'treasury-operations-dashboard.png') });
shots.push('treasury-operations-dashboard');
await p.setViewportSize({ width: 1180, height: 900 });
await shot('treasury-yield', '#perfSection', '#perfUsd{display:none}');
await shot('treasury-ladder', '#ladderSection');
await shot('treasury-limits', '#limitsSection');
await p.click('.seg.views [data-v="execution"]');
await shot('treasury-strategies', '#stratSection', '#sleeveUsd, #sleeveRewards{display:none}');
await shot('treasury-engine', '#movesSection');
await p.click('[data-p="Morpho"]'); await p.click('[data-a="deposit"]'); await p.click('[data-t="USDC"]'); await p.click('[data-amt="all"]'); await p.click('[data-v2="Steakhouse USDC"]'); await p.click('#dBuild');
await shot('treasury-desk', '#deskSection');
await shot('treasury-review', '#safeSection');
await p.click('#permMap .nd >> nth=4');
await shot('treasury-permissions', '#permSection');
await b.close();
for (const n of shots) {
  execFileSync('python', ['-c', `from PIL import Image\nim=Image.open(r'${path.join(tmp, n + '.png')}').convert('RGB')\nim.save(r'${path.resolve('public/previews', n + '.jpg')}', quality=84, optimize=True, progressive=True)\nprint('${n}', im.size)`], { stdio: 'inherit' });
}
rmSync(tmp, { recursive: true, force: true });
