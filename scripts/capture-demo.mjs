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
await p.goto(base, { waitUntil: 'networkidle' });
await p.addStyleTag({ content: '.navbar{position:static!important} .demo-banner{display:none} .sidenav{display:none!important} .wrap{margin:0 auto!important}' });
const shots = [];
async function shot(name, locator, hideCss = '') {
  const tag = hideCss ? await p.addStyleTag({ content: hideCss }) : null;
  await p.waitForTimeout(150);
  await p.locator(locator).screenshot({ path: path.join(tmp, name + '.png') });
  if (tag) await tag.evaluate((n) => n.remove());
  shots.push(name);
}
await p.setViewportSize({ width: 1200, height: 750 });
await p.screenshot({ path: path.join(tmp, 'bespoke-funds-dashboard.png') });
shots.push('bespoke-funds-dashboard');
await p.setViewportSize({ width: 1180, height: 900 });
await shot('bespoke-yield', '#perfSection', '#perfUsd{display:none}');
await shot('bespoke-ladder', '#ladderSection');
await shot('bespoke-limits', '#limitsSection');
await p.click('.seg.views [data-v="execution"]');
await shot('bespoke-strategies', '#stratSection', '#sleeveUsd, #sleeveRewards{display:none}');
await shot('bespoke-engine', '#movesSection');
await p.click('[data-p="Morpho"]'); await p.click('[data-a="deposit"]'); await p.click('[data-t="USDC"]'); await p.click('[data-amt="all"]'); await p.click('[data-v2="Steakhouse USDC"]'); await p.click('#dBuild');
await shot('bespoke-desk', '#deskSection');
await shot('bespoke-review', '#safeSection');
await p.click('#permMap .nd >> nth=4');
await shot('bespoke-permissions', '#permSection');
await b.close();
for (const n of shots) {
  execFileSync('python', ['-c', `from PIL import Image\nim=Image.open(r'${path.join(tmp, n + '.png')}').convert('RGB')\nim.save(r'${path.resolve('public/previews', n + '.jpg')}', quality=84, optimize=True, progressive=True)\nprint('${n}', im.size)`], { stdio: 'inherit' });
}
rmSync(tmp, { recursive: true, force: true });
