/* Funds dashboard mockup. Sample data for an illustrative fund; no network calls. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const usd = (v) => '$' + Math.round(v).toLocaleString('en-US');
const usdM = (v) => (Math.abs(v) >= 1e6 ? '$' + (v / 1e6).toFixed(2) + 'M' : Math.abs(v) >= 1e3 ? '$' + Math.round(v / 1e3) + 'k' : '$' + Math.round(v));
const pct = (v, d = 1) => v.toFixed(d) + '%';
const ethAmt = (v) => (v < 1 ? v.toFixed(4) : v.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })) + ' ETH';
const ci = (t) => `<i class="ci" title="${esc(t)}">i</i>`;

/* ---------------- sample book ---------------- */
const ETH_PX = 1512.4;
const T0 = { w: 'T0' }, T1 = { w: 'T1' };
const USD = [
  { proto: 'fluid', venue: 'Lend USDC [USDC]', val: 10214330, apy: 6.42, src: 'live', mtd: 14080,
    exit: { ...T0, mech: 'redeem the fToken against Liquidity Layer free liquidity', wait: 'instant · free liquidity 2.0× our position', chip: 'live', note: 'on-chain free liquidity · 15:34 UTC' } },
  { proto: 'morphoVaults', venue: 'Steakhouse USDC [steakUSDC]', val: 5912000, apy: 5.91, src: 'live', mtd: 7520,
    exit: { ...T0, mech: 'vault redeem, adapter liquidity', wait: 'instant while adapters liquid', chip: 'typical', note: 'typical figure' } },
  { proto: 'maple', venue: 'Syrup USDC [syrupUSDC]', val: 5310500, apy: 6.74, src: 'live', mtd: 7790,
    exit: { ...T0, mech: "Maple's withdrawal queue, processed from the pool's strategies; or sell syrup on CoW", wait: 'instant (queue processed in minutes)', chip: 'live', note: 'Maple WithdrawalManagerQueue · 16:19 UTC' } },
  { proto: 'morphoVaults', venue: 'Gauntlet USDC Prime [gtUSDCp]', val: 3180400, apy: 3.97, src: 'live', mtd: 2740,
    exit: { ...T0, mech: 'vault redeem, adapter liquidity', wait: 'instant while adapters liquid', chip: 'typical', note: 'typical figure' } },
  { proto: 'fluid', venue: 'Lend GHO [GHO]', val: 2890100, apy: 7.32, src: 'live', mtd: 4620,
    exit: { ...T0, mech: 'redeem the fToken against Liquidity Layer free liquidity', wait: 'instant up to $119k (0.04× our position)', chip: 'live', partial: true, note: 'on-chain free liquidity · 15:34 UTC' } },
  { proto: 'sky', venue: 'Savings USDS [sUSDS]', val: 2450000, apy: 4.5, src: 'live', mtd: 2410,
    exit: { ...T0, mech: 'redeem sUSDS for USDS, then the peg module to USDC', wait: 'instant · no queue', chip: 'typical', note: 'savings contract' } },
  { proto: '(wallet)', venue: 'idle in Safe [USDC]', val: 443000, apy: 0, src: 'live', mtd: 0, idle: true,
    exit: { ...T0, mech: 'already cash in the Safe', wait: 'instant', chip: 'live', note: 'Safe balance · 16:19 UTC' } },
  { proto: 'horizon', venue: 'RLUSD', apy: 5.42, src: 'live' },
  { proto: 'aave_v3', venue: 'USDC', apy: 4.86, src: 'live' },
  { proto: 'spark', venue: 'USDC [spUSDC]', apy: 4.71, src: 'live' },
  { proto: 'compound_v3', venue: 'USDC [cUSDCv3]', apy: 4.12, src: 'live' },
  { proto: 'aave_v3', venue: 'USDT', apy: 4.05, src: 'live' },
  { proto: 'ethena', venue: 'sUSDe', apy: 0, src: 'n/a', closed: true },
];
const ETH = [
  { proto: 'ether_fi', venue: 'weETH [weETH]', eth: 3400.0, apy: 3.73, src: 'live', rebate: true, mtd: 4062,
    exit: { ...T1, mech: 'ether.fi withdrawal request, finalised by the oracle; or sell weETH on a DEX', wait: 'about 4 days (queue)', chip: 'live', note: 'ether.fi withdrawal queue · 16:19 UTC' } },
  { proto: 'lido', venue: 'wstETH [wstETH]', eth: 0.1524, apy: 3.37, src: 'live', mtd: 0,
    exit: { ...T0, mech: 'sell on a DEX; Lido withdrawal queue for size', wait: 'instant at DEX depth', chip: 'typical', note: 'typical figure' } },
  { proto: 'lido', venue: 'ETH [stETH]', apy: 3.37, src: 'live', closed: true },
  { proto: 'stakewise_v3', venue: 'Genesis Vault - ETH [ETH]', note: 'net of 0.04 osETH minted', eth: 4300.0, apy: 3.32, src: 'live', mtd: 4990,
    exit: { ...T1, mech: 'StakeWise exit queue: unstake, wait for validators, claim', wait: 'about 2 days (exit queue)', chip: 'live', note: 'StakeWise exit queue · 16:19 UTC' } },
  { proto: 'morphoVaults', venue: 'Gauntlet WETH Prime [gtWETH]', eth: 2950.0, apy: 3.28, src: 'live', mtd: 2770, canExit: true,
    exit: { ...T0, mech: 'vault redeem, adapter liquidity', wait: 'instant while adapters liquid', chip: 'typical', note: 'typical figure' } },
  { proto: 'rocket_pool', venue: 'rETH', apy: 2.63, src: 'live' },
  { proto: 'origin', venue: 'OETH', apy: 2.53, src: 'live' },
  { proto: 'aave_v3', venue: 'osETH', apy: 2.43, src: 'live' },
  { proto: 'aave_v3', venue: 'WETH', apy: 2.25, src: 'live' },
  { proto: 'stader', venue: 'ETHx', apy: 2.08, src: 'llama' },
  { proto: 'spark', venue: 'WETH [spWETH]', apy: 1.41, src: 'live' },
  { proto: 'ankr', venue: 'ankrETH', apy: 0.49, src: 'live' },
  { proto: 'spark', venue: 'wstETH [spwstETH]', apy: null, src: 'n/a', closed: true },
];
ETH.forEach((p) => { if (p.eth) p.val = p.eth * ETH_PX; });
const REWARDS = [
  { proto: '(wallet)', venue: 'idle in Safe [COMP]', amt: '8.38 COMP', val: 94, apy: 0, src: 'live', idle: true },
  { proto: 'merkl', venue: 'claimable GHO (merkl)', amt: '4,010.1 GHO', val: 4009 },
  { proto: 'merkl', venue: 'claimable USDC (merkl)', amt: '739.6 USDC', val: 740 },
  { proto: 'merkl', venue: 'claimable USD3 (merkl)', amt: '217.8 USD3', val: 260 },
  { proto: 'uniswap', venue: 'claimable fees, WETH (LP position)', amt: '0.0009 WETH', val: 1 },
];
const held = (xs) => xs.filter((p) => p.val);
const sum = (xs) => xs.reduce((a, p) => a + (p.val || 0), 0);
const STABLES = sum(USD), ETHV = sum(ETH), REW = sum(REWARDS), NAV = STABLES + ETHV + REW;
const blended = (xs) => { const h = held(xs); return h.reduce((a, p) => a + p.val * p.apy, 0) / sum(h); };
const FLOOR = 30000000, TARGET = 65, BAND = 5, CAP = 30;
const BENCH_USD = 4.30, BENCH_ETH = 2.59;
const byProto = {};
[...USD, ...ETH].forEach((p) => { if (p.val && p.proto !== '(wallet)') byProto[p.proto] = (byProto[p.proto] || 0) + p.val; });

/* ---------------- shell: views, nav, toast ---------------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 3600); }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-toast]'); if (b) toast(b.dataset.toast); });
$$('.clients button').forEach((b, i) => b.addEventListener('click', () => { if (i) toast('This mockup carries one sample fund. The dashboard switches between every fund it manages and a firm-wide view.'); }));

let view = 'holdings';
function setView(v, scrollTo) {
  view = v;
  $$('[data-v]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
  $$('.view').forEach((s) => (s.hidden = s.dataset.view !== v));
  buildNav();
  if (scrollTo) { const el = document.getElementById(scrollTo); if (el) el.scrollIntoView(); } else window.scrollTo(0, 0);
}
$$('[data-v]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.v)));
function buildNav() {
  const secs = $$(`.view[data-view="${view}"] > section[data-nav]`);
  $('#navlist').innerHTML = secs.map((s) => `<a href="#${s.id}" data-id="${s.id}"><span class="rag ${s.dataset.rag || ''}"></span>${esc(s.dataset.nav)}<small>${esc(s.dataset.sub || '')}</small></a>`).join('');
}
const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) $$('#navlist a').forEach((a) => a.classList.toggle('on', a.dataset.id === e.target.id)); }), { rootMargin: '-30% 0px -60% 0px' });
$$('section[data-nav]').forEach((s) => spy.observe(s));

/* ---------------- overview ---------------- */
function renderHero() {
  const mtdYield = [...USD, ...ETH].reduce((a, p) => a + (p.mtd || 0), 0);
  const sUsd = blended(USD), sEth = blended(ETH.filter((p) => p.val));
  const deployedUsd = sum(USD.filter((p) => !p.idle)), stShare = (STABLES / NAV) * 100;
  const idle = sum(USD.filter((p) => p.idle)) + REW;
  const lim = limitRows(), inb = lim.filter((r) => r.status !== 'b').length;
  $('#heroTitle').textContent = 'Earning 0.10% month to date, 2.5 bps over the benchmark';
  $('#hero').innerHTML = `
  <div class="hero-top">
    <div class="hero-big"><div class="v">0.10%</div><div class="l">month-to-date return, time-weighted</div>
      <span class="pill ok">+2.5 bps vs benchmark</span>
      <div class="d">+${usd(mtdYield)} of yield · 4.64% annualised · benchmark 0.07% for the period · 0.09% net of fees</div></div>
    <div class="hero-kpis">
      <div class="kpi"><div class="t">Net asset value</div><div class="v">${usdM(NAV)}</div><div class="d">${Math.round(100 - stShare)}% ETH · ${Math.round(stShare)}% stablecoins · target ${TARGET} / ${100 - TARGET}</div></div>
      <div class="kpi"><div class="t">Stablecoin yield, blended</div><div class="v">${pct(sUsd, 2)}</div><span class="pill ok">+${Math.round((sUsd - BENCH_USD) * 100)} bps</span><div class="d" style="margin-top:6px">vs ${pct(BENCH_USD, 2)} benchmark · ${usdM(deployedUsd)} deployed</div></div>
      <div class="kpi"><div class="t">ETH yield, blended</div><div class="v">${pct(sEth, 2)}</div><span class="pill ok">+${Math.round((sEth - BENCH_ETH) * 100)} bps</span><div class="d" style="margin-top:6px">vs ${pct(BENCH_ETH, 2)} benchmark · ${usdM(ETHV)} deployed</div></div>
      <div class="kpi"><div class="t">Not earning</div><div class="v">${usdM(idle)}</div><div class="d">${usdM(idle - REW)} idle · ${usdM(REW)} rewards to claim</div></div>
    </div>
  </div>
  <div class="alloc"><div class="st" style="width:${stShare}%"></div><div class="floor" style="left:${(FLOOR / NAV) * 100}%"><span>floor ${usdM(FLOOR)}</span></div></div>
  <div class="legend"><span><i style="background:var(--ink)"></i>stablecoins ${usdM(STABLES)}</span><span><i style="background:var(--sage)"></i>ETH ${usdM(ETHV)}</span></div>
  <div class="status"><span><span class="dot"></span>Stable floor ${usdM(FLOOR)} met</span><span><span class="dot"></span>${inb} of ${lim.length} policy checks in bounds</span><span><span class="dot w"></span>${lim.filter((r) => r.status === 'w').length} near a limit</span><span><span class="dot m"></span>${usdM(REW)} of rewards claimable <button class="lnk" data-toast="Claim builds a Merkl claim on the desk, then the same simulate and propose path.">claim</button></span></div>`;
}

/* ---------------- yield vs benchmark ---------------- */
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const DAYS = 90, D0 = Date.UTC(2026, 8, 10);
const dayLabel = (d) => new Date(D0 + d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
function path(knots, seed, noise = 0.012, from = 0, to = DAYS - 1) {
  const r = rng(seed); let drift = 0;
  return Array.from({ length: DAYS }, (_, d) => {
    if (d < from || d > to) return null;
    let i = 0; while (i < knots.length - 2 && knots[i + 1][0] <= d) i++;
    const [d0, v0] = knots[i], [d1, v1] = knots[i + 1];
    const base = d1 === d0 ? v1 : v0 + ((v1 - v0) * Math.max(0, Math.min(1, (d - d0) / (d1 - d0))));
    drift = drift * 0.8 + (r() - 0.5) * noise; return +(base + drift).toFixed(3);
  });
}
function blend(lines, weights) { return Array.from({ length: DAYS }, (_, d) => { let a = 0, w = 0; lines.forEach((l, i) => { if (l[d] != null) { a += l[d] * weights[i]; w += weights[i]; } }); return w ? +(a / w).toFixed(3) : null; }); }
function sleeveLines(kind) {
  if (kind === 'eth') {
    const bench = path([[0, 2.27], [53, 2.29], [55, 2.66], [76, 2.79], [78, 2.4], [84, 2.42], [89, 2.59]], 3, 0.006);
    const we = path([[0, 2.35], [53, 2.36], [56, 2.55], [75, 2.68], [80, 2.52], [89, 2.70]], 7);
    const gen = path([[0, 2.38], [50, 2.47], [56, 2.55], [75, 2.46], [80, 2.36], [89, 2.62]], 11);
    const mo = path([[0, 2.30], [20, 2.44], [40, 2.34], [46, 2.20], [53, 2.21], [55, 2.65], [66, 2.60]], 19, 0.02, 0, 66);
    const ws = path([[0, 2.26], [40, 2.28]], 23, 0.008, 0, 40);
    const gross = blend([we, gen, mo], [ETH[0].val, ETH[3].val, ETH[4].val]);
    return [
      { n: 'Benchmark', tag: 'benchmark', src: 'vaults.fyi', c: '#1D1D1D', dash: '2 3', w: 2, s: bench, bench: true },
      { n: 'Blended book, gross', tag: 'blended gross', c: '#1D1D1D', w: 3.2, s: gross },
      { n: 'Blended book, net of fee', tag: 'blended net', c: '#706E66', dash: '6 4', w: 2, s: gross.map((v) => (v == null ? null : +(v - 0.5).toFixed(3))) },
      { n: 'weETH ether.fi', tag: 'position', src: 'vaults.fyi', c: '#3b5b9a', w: 1.6, s: we },
      { n: 'Genesis Vault StakeWise', tag: 'position', src: 'vaults.fyi', c: '#2f7a6b', w: 1.6, s: gen },
      { n: 'Gauntlet WETH Prime Morpho', tag: 'position', src: 'vaults.fyi', c: '#9a7a1c', w: 1.6, s: mo },
      { n: 'wstETH Lido', tag: 'position', src: 'vaults.fyi', c: '#8b1e3f', w: 1.6, s: ws },
    ];
  }
  const bench = path([[0, 5.05], [30, 4.85], [60, 4.55], [89, 4.30]], 31, 0.01);
  const fl = path([[0, 6.9], [30, 6.4], [60, 6.7], [89, 6.42]], 37, 0.05);
  const st = path([[0, 6.2], [45, 5.7], [89, 5.91]], 41, 0.03);
  const sy = path([[0, 6.9], [50, 6.6], [89, 6.74]], 43, 0.02);
  const gt = path([[0, 4.6], [45, 4.2], [89, 3.97]], 47, 0.03);
  const gho = path([[0, 8.1], [30, 7.5], [60, 7.9], [89, 7.32]], 53, 0.06);
  const su = path([[0, 4.75], [89, 4.5]], 59, 0.005);
  const w = USD.slice(0, 6).map((p) => p.val);
  const gross = blend([fl, st, sy, gt, gho, su], w);
  return [
    { n: 'Benchmark', tag: 'benchmark', src: 'vaults.fyi', c: '#1D1D1D', dash: '2 3', w: 2, s: bench, bench: true },
    { n: 'Blended book, gross', tag: 'blended gross', c: '#1D1D1D', w: 3.2, s: gross },
    { n: 'Blended book, net of fee', tag: 'blended net', c: '#706E66', dash: '6 4', w: 2, s: gross.map((v) => (v == null ? null : +(v - 0.5).toFixed(3))) },
    { n: 'Lend USDC Fluid', tag: 'position', src: 'vaults.fyi', c: '#3b5b9a', w: 1.6, s: fl },
    { n: 'Syrup USDC Maple', tag: 'position', src: 'vaults.fyi', c: '#2f7a6b', w: 1.6, s: sy },
    { n: 'Steakhouse USDC Morpho', tag: 'position', src: 'vaults.fyi', c: '#9a7a1c', w: 1.6, s: st },
    { n: 'Lend GHO Fluid', tag: 'position', src: 'vaults.fyi', c: '#6b4bb8', w: 1.6, s: gho },
    { n: 'Gauntlet USDC Prime Morpho', tag: 'position', src: 'vaults.fyi', c: '#8b1e3f', w: 1.6, s: gt },
    { n: 'Savings USDS Sky', tag: 'position', src: 'DeFiLlama', c: '#b0603a', w: 1.6, s: su },
  ];
}
function renderPerf(el, kind) {
  const lines = sleeveLines(kind), bench = lines[0].s;
  const title = kind === 'eth' ? 'ETH: positions against the benchmark' : 'Stablecoins: positions against the benchmark';
  const mandate = kind === 'eth'
    ? 'Mandate benchmark: TVL-weighted Lido stETH 75%, ether.fi weETH 18%, Rocket Pool rETH 4%, Liquid Collective LsETH 2%, StakeWise osETH 1%, base APY on both sides (incentives stripped, as the mandate reads it). Net = gross less a 0.50% management fee a year on month-end treasury, no performance fee.'
    : 'Mandate benchmark: TVL-weighted Aave v3 USDC 40%, Sky sUSDS 30%, Compound v3 USDC 15%, Spark USDC 15%, base APY. Net = gross less a 0.50% management fee a year.';
  el.innerHTML = `<h3>${title} ${ci('Each line is the trailing 30-day average of the venue’s daily spot APY.')}</h3><p class="mandate">${mandate}</p>
    <div class="chart"><svg viewBox="0 0 1100 320" role="img" aria-label="${esc(title)}"></svg><div class="tip"></div></div>
    <div class="scroll"><table class="tbl lines"><thead><tr><th></th><th>Line ${ci('The benchmark, the book and each position held in the window.')}</th><th class="r">Days above ${ci('Days the line beat the benchmark, counting only days both had a figure.')}</th><th class="r">Days below ${ci('Days the line trailed the benchmark.')}</th><th class="r">Latest ${ci('Last day in the window.')}</th><th class="r">90-day average ${ci('Mean of the days the line has a figure.')}</th></tr></thead><tbody>
    ${lines.map((l, i) => {
      let up = 0, dn = 0; l.s.forEach((v, d) => { if (v != null && bench[d] != null && !l.bench) (v >= bench[d] ? up++ : dn++); });
      const vs = l.s.filter((v) => v != null), last = [...l.s].reverse().find((v) => v != null);
      const avg = vs.reduce((a, v) => a + v, 0) / vs.length;
      return `<tr><td><input type="checkbox" checked data-i="${i}" aria-label="Show ${esc(l.n)}"></td><td><span class="key" style="border-top-color:${l.c};border-top-style:${l.dash ? (l.w > 2.5 ? 'solid' : l.dash.startsWith('2') ? 'dotted' : 'dashed') : 'solid'};border-top-width:${Math.min(l.w, 3)}px"></span>${esc(l.n)} <span class="pill">${l.tag}</span>${l.src ? ` <span class="pill">${l.src}</span>` : ''}</td>
      <td class="r num">${l.bench ? '–' : up}</td><td class="r num">${l.bench ? '–' : dn}</td><td class="r num">${pct(last, 2)}</td><td class="r num">${l.tag.startsWith('blended') ? '<b>' + pct(avg, 2) + '</b>' : pct(avg, 2)}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  const svg = $('svg', el), tip = $('.tip', el), on = lines.map(() => true);
  const all = lines.flatMap((l) => l.s.filter((v) => v != null));
  const lo = Math.floor((Math.min(...all) - 0.1) * 4) / 4, hi = Math.ceil((Math.max(...all) + 0.1) * 4) / 4;
  const X = (d) => 46 + (d / (DAYS - 1)) * 1030, Y = (v) => 16 + (1 - (v - lo) / (hi - lo)) * 270;
  const step = hi - lo > 2 ? 1 : 0.5;
  function draw(hover) {
    let g = '';
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) g += `<line x1="46" x2="1076" y1="${Y(v)}" y2="${Y(v)}" stroke="#ecebe8"/><text x="38" y="${Y(v) + 4}" font-size="11" fill="#706E66" text-anchor="end" font-family="Lexend">${+v.toFixed(2)}%</text>`;
    [0, 29, 59, 89].forEach((d) => (g += `<text x="${X(d)}" y="306" font-size="11" fill="#37352F" text-anchor="${d === 89 ? 'end' : d ? 'middle' : 'start'}" font-family="Lexend">${dayLabel(d)}</text>`));
    lines.forEach((l, i) => {
      if (!on[i]) return; let p = '', pen = false;
      l.s.forEach((v, d) => { if (v == null) { pen = false; return; } p += (pen ? 'L' : 'M') + X(d).toFixed(1) + ' ' + Y(v).toFixed(1); pen = true; });
      g += `<path d="${p}" fill="none" stroke="${l.c}" stroke-width="${l.w}" ${l.dash ? `stroke-dasharray="${l.dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
    });
    if (on[0]) { const v = bench[DAYS - 1]; g += `<text x="${X(DAYS - 1) - 6}" y="${Y(v) - 8}" font-size="11.5" fill="#1D1D1D" text-anchor="end" font-family="Lexend">benchmark ${pct(v, 2)}</text>`; }
    if (hover != null) g += `<line x1="${X(hover)}" x2="${X(hover)}" y1="14" y2="288" stroke="#1D1D1D" stroke-opacity=".25"/>`;
    g += `<rect x="46" y="10" width="1030" height="282" fill="transparent" class="hit"/>`;
    svg.innerHTML = g;
  }
  draw();
  svg.addEventListener('mousemove', (e) => {
    const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 1100;
    const d = Math.max(0, Math.min(DAYS - 1, Math.round(((x - 46) / 1030) * (DAYS - 1)))); draw(d);
    tip.innerHTML = `<b>${dayLabel(d)} 2026</b><br>` + lines.map((l, i) => (on[i] && l.s[d] != null ? `${esc(l.n)}: ${pct(l.s[d], 2)}` : '')).filter(Boolean).join('<br>');
    tip.style.display = 'block'; tip.style.left = Math.min(Math.max(e.clientX - el.querySelector('.chart').getBoundingClientRect().left, 110), r.width - 110) + 'px'; tip.style.top = (e.clientY - r.top - 10) + 'px';
  });
  svg.addEventListener('mouseleave', () => { tip.style.display = 'none'; draw(); });
  $$('input[type=checkbox]', el).forEach((c) => c.addEventListener('change', () => { on[+c.dataset.i] = c.checked; draw(); }));
}

/* ---------------- liquidity ladder ---------------- */
const GROUPS = [
  { w: 'T0', label: 'T+0 · same block', chip: ['GREEN', 'ok'], d: 'Instant redemption or withdrawal, or a queue the venue processes within the hour · also sellable on a DEX at a spread', s: 'instant · free liquidity', stripe: '' },
  { w: 'T1', label: 'T+1 to T+7 · exit queue', chip: ['AMBER', 'warn'], d: 'A protocol exit queue measured in days · the token can still be sold on a DEX at a spread meanwhile', s: 'about 2 to 4 days', stripe: 'w' },
];
const ladderOpen = new Set(['T0']);
function renderLadder() {
  const all = [...held(USD), ...held(ETH)];
  let h = `<thead><tr><th>Exit window ${ci('How long until the position is cash in the Safe.')}</th><th>Venue ${ci('Protocol and venue.')}</th><th>Exit mechanism ${ci('What an exit actually does on-chain.')}</th><th>Expected wait ${ci('Read live from the venue where it can be, otherwise the typical figure, labelled.')}</th><th class="r">Amount ${ci('Units, for non-dollar positions.')}</th><th class="r">Value ${ci('Market value.')}</th><th class="r">% NAV ${ci('Share of net asset value.')}</th></tr></thead><tbody>`;
  GROUPS.forEach((g) => {
    const rows = all.filter((p) => p.exit.w === g.w).sort((a, b) => b.val - a.val), v = sum(rows), open = ladderOpen.has(g.w);
    h += `<tr class="grp${open ? ' open' : ''}" data-g="${g.w}"><td><span class="car">›</span>${g.label} <span class="muted" style="font-size:12px">${rows.length} items</span><br><span class="pill ${g.chip[1]} word">${g.chip[0]}</span></td><td colspan="2">${g.d}</td><td class="wait">${g.s}${g.w === 'T0' ? '<div class="meter"><span style="width:72%"></span></div>' : ''}</td><td></td><td class="r num" style="color:var(--good)">${usdM(v)}</td><td class="r num" style="color:var(--good)">${pct((v / NAV) * 100)}</td></tr>`;
    if (open) rows.forEach((p) => {
      h += `<tr class="v"><td class="stripe ${p.exit.partial ? 'w' : g.stripe}"></td><td>${esc(p.proto)} · ${esc(p.venue)}</td><td class="muted">${esc(p.exit.mech)}</td>
      <td class="wait">${esc(p.exit.wait)} <span class="pill ${p.exit.chip === 'live' ? 'ok' : ''}">${p.exit.chip}</span>${p.exit.partial ? ' <span class="pill warn">partly liquid</span>' : ''}<small>${esc(p.exit.note)}</small></td>
      <td class="r num">${p.eth ? ethAmt(p.eth) : '–'}</td><td class="r num">${usd(p.val)}</td><td class="r num">${pct((p.val / NAV) * 100)}</td></tr>`;
    });
  });
  $('#ladder').innerHTML = h + '</tbody>';
  $$('#ladder tr.grp').forEach((r) => r.addEventListener('click', () => { const g = r.dataset.g; ladderOpen.has(g) ? ladderOpen.delete(g) : ladderOpen.add(g); renderLadder(); }));
}
$('#ladAll').addEventListener('click', () => { GROUPS.forEach((g) => ladderOpen.add(g.w)); renderLadder(); });
$('#ladNone').addEventListener('click', () => { ladderOpen.clear(); renderLadder(); });

/* ---------------- limits ---------------- */
function limitRows() {
  const st = (STABLES / NAV) * 100, rows = [];
  const status = (u) => (u >= 1 ? 'b' : u >= 0.9 ? 'w' : 'g');
  const fu = FLOOR / STABLES;
  rows.push({ name: 'Stablecoin floor (unconditional, senior to the split)', src: 'Investment policy §3.1', cur: usd(STABLES), lim: '≥ ' + usd(FLOOR), u: Math.min(fu, 1), status: STABLES < FLOOR ? 'b' : fu >= 0.97 ? 'w' : 'g', head: usd(STABLES - FLOOR), note: `stables ${usd(STABLES)} vs ${usd(FLOOR)} (buffer ${usd(STABLES - FLOOR)})` });
  const drift = st - TARGET, du = Math.abs(drift) / BAND;
  rows.push({ name: 'Target allocation (stables vs volatile, by market value)', src: 'Investment policy §3.2', cur: pct(st), lim: `${pct(TARGET - BAND)} – ${pct(TARGET + BAND)}`, u: du, status: status(du), head: usd(((BAND - Math.abs(drift)) / 100) * NAV), note: `stables ${pct(st)} · effective stable target ${pct(TARGET)} · drift ${drift >= 0 ? '+' : ''}${drift.toFixed(1)} pts` });
  Object.entries(byProto).filter(([, v]) => v / NAV > 0.01).sort((a, b) => b[1] - a[1]).forEach(([p, v]) => {
    const s = (v / NAV) * 100, u = s / CAP, ethU = ETH.filter((x) => x.proto === p).reduce((a, x) => a + (x.eth || 0), 0);
    rows.push({ name: `Single-protocol cap ${CAP}% of NAV: ${p}`, src: 'Investment policy §4.1', cur: `${pct(s)}<span class="sub">${usd(v)}</span>`, lim: `≤ ${CAP}%<span class="sub">${usd((CAP / 100) * NAV)}</span>`, u, status: status(u), head: usd((CAP / 100) * NAV - v) + (ethU > 1 ? ` <span class="sub" style="display:inline">${((((CAP / 100) * NAV) - v) / ETH_PX).toLocaleString('en-US', { maximumFractionDigits: 1 })} ETH</span>` : ''), note: `${pct(s)} (${usd(v)}) · headroom ${usd((CAP / 100) * NAV - v)}` });
  });
  const lst = ['ether_fi', 'lido', 'stakewise_v3'].reduce((a, p) => a + (byProto[p] || 0), 0), lu = (lst / NAV) * 100 / 30;
  rows.push({ name: 'Liquid staking and restaking ≤ 30% of NAV', src: 'Investment policy §4.3', cur: pct((lst / NAV) * 100), lim: '≤ 30%', u: lu, status: status(lu), head: usd(0.3 * NAV - lst), note: `weETH, wstETH and StakeWise Genesis together` });
  const idle = sum(USD.filter((p) => p.idle)), iu = (idle / NAV) * 100 / 2;
  rows.push({ name: 'Idle cash ≤ 2% of NAV', src: 'Desk rule', cur: pct((idle / NAV) * 100, 2), lim: '≤ 2%', u: iu, status: status(iu), head: usd(0.02 * NAV - idle), note: `${usd(idle)} idle USDC; a deposit is on the move list` });
  const t0 = sum([...held(USD), ...held(ETH)].filter((p) => p.exit.w === 'T0')), t0s = (t0 / NAV) * 100, tu = 50 / t0s;
  rows.push({ name: 'Cash within one day ≥ 50% of NAV', src: 'Investment policy §5', cur: pct(t0s), lim: '≥ 50%', u: tu, status: status(tu), head: usd(t0 - 0.5 * NAV), note: 'T+0 bucket of the liquidity ladder' });
  return rows;
}
function renderLimits() {
  const rows = limitRows(), word = { g: ['in-bounds', 'ok'], w: ['near', 'warn'], b: ['breach', 'bad'] };
  $('#limits').innerHTML = `<thead><tr><th></th><th>Limit ${ci('Each limit as the policy words it.')}</th><th>Source ${ci('Where the limit comes from.')}</th><th class="r">Current ${ci('The live figure.')}</th><th class="r">Limit ${ci('The bound.')}</th><th>Utilisation ${ci('Share of the limit used; amber from 90%.')}</th><th class="r">Headroom ${ci('Dollars before the limit binds.')}</th><th class="r">To rebalance ${ci('What a trade would have to move to clear a breach.')}</th><th>Note ${ci('Plain-words reading.')}</th></tr></thead><tbody>` +
    rows.map((r) => `<tr><td class="stripe ${r.status}"></td><td class="name">${esc(r.name)}</td><td class="src">${esc(r.src)}</td><td class="r num">${r.cur}</td><td class="r num">${r.lim}</td><td><div class="ubar"><span class="${r.status}" style="width:${Math.min(100, r.u * 100).toFixed(0)}%"></span></div></td><td class="r num">${r.head}</td><td class="r">–</td><td class="note"><span class="pill ${word[r.status][1]} word">${word[r.status][0]}</span> ${r.note}</td></tr>`).join('') + '</tbody>';
  const sec = $('#limitsSection'); sec.dataset.rag = rows.some((r) => r.status === 'b') ? 'b' : rows.some((r) => r.status === 'w') ? 'w' : 'g';
}

/* ---------------- current strategies ---------------- */
function sleeve(el, title, rows, total, isEth, extra) {
  const sorted = [...rows].sort((a, b) => (b.val || 0) - (a.val || 0) || (b.apy ?? -1) - (a.apy ?? -1));
  const bl = blended(rows.filter((p) => p.val));
  el.innerHTML = `<div class="panel"><div class="panel-h"><span class="t ${extra ? 'caps' : ''}">${title}</span><span class="s"><b>${usdM(total)}</b> · ${pct((total / NAV) * 100)} of NAV${extra ? '' : ` · blended <b>${pct(bl, 2)}</b>`}</span></div><div class="scroll"><table class="tbl">
  <thead><tr><th>Op. ${ci('Pick a position for a manual move.')}</th><th class="col-exit">Exit ${ci('Opens a withdraw on the desk.')}</th><th>Protocol ${ci('Protocol.')}</th><th>Venue ${ci('Vault, market or pool.')}</th><th class="r">Amount ${ci('Units held.')}</th><th class="r">Value ${ci('Market value.')}</th><th class="r">% NAV ${ci('Share of NAV.')}</th><th class="r">APY ${ci('Live base APY; source labelled.')} ▾</th><th class="r">MTD yield ${ci('Yield earned this month.')}</th></tr></thead><tbody>
  ${sorted.map((p) => {
    const h = !!p.val, cls = p.idle ? 'idle' : h ? '' : 'dim';
    const status = p.closed ? ' <span class="pill bad">closed by policy</span>' : !h ? ' <span class="tag">no funds</span>' : '';
    const amt = p.amt || (p.eth ? ethAmt(p.eth) : h ? Math.round(p.val).toLocaleString('en-US') + ' ' + (p.venue.match(/\[(.+?)\]/)?.[1] || '') : '–');
    const apy = p.apy == null ? 'n/a' : extra && !p.idle ? 'n/a' : `${pct(p.apy, 2)} <span class="pill">${p.src}</span>${p.rebate ? '<br><span class="pill ok" style="font-family:var(--mono)">+rebate</span>' : ''}`;
    return `<tr class="${cls}"><td>${h && !extra || p.idle ? '<input type="checkbox" aria-label="Select">' : '–'}</td><td class="col-exit">${p.canExit ? '<button class="op-ex" data-toast="Exit opens the desk with a withdraw from this vault pre-filled.">Exit</button>' : '–'}</td>
    <td ${h ? 'style="font-weight:600"' : ''}>${esc(p.proto)}</td><td>${esc(p.venue)}${p.note ? ` <span class="tag" style="font-weight:400">${esc(p.note)}</span>` : ''}${status}</td>
    <td class="r num">${h ? amt : '–'}</td><td class="r num">${usd(p.val || 0)}</td><td class="r num">${pct(((p.val || 0) / NAV) * 100)}</td><td class="r num">${apy}</td><td class="r num ${p.mtd ? 'pos' : ''}">${p.mtd != null && h ? '+' + usd(p.mtd) : '–'}</td></tr>`;
  }).join('')}</tbody></table></div></div>`;
}

/* ---------------- rebalancing engine ---------------- */
const MOVES = [
  { cat: 'USD', from: '(wallet) idle in Safe [USDC]', fromRate: 0, size: 443000,
    dests: [{ to: 'morphoVaults Steakhouse USDC', after: 5.84, head: 5.91, d7: 5.95, d30: 5.91, tvl: 412.6e6 }, { to: 'aave_v3 USDC', after: 4.84, head: 4.86, d7: 4.9, d30: 4.88, tvl: 3.1e9 }, { to: 'horizon RLUSD', after: 5.33, head: 5.42, d7: 5.39, d30: 5.42, tvl: 147.92e6, swap: 2.9, pair: 'USDC→RLUSD' }] },
  { cat: 'USD', from: 'morphoVaults Gauntlet USDC Prime [gtUSDCp]', fromRate: 3.97, size: 3180400,
    dests: [{ to: 'horizon RLUSD', after: 5.23, head: 5.42, d7: 5.39, d30: 5.42, tvl: 147.92e6, swap: 2.9, pair: 'USDC→RLUSD' }, { to: 'aave_v3 USDC', after: 4.79, head: 4.86, d7: 4.9, d30: 4.88, tvl: 3.1e9 }] },
  { cat: 'USD', from: 'sky Savings USDS [sUSDS]', fromRate: 4.5, size: 2450000, capProto: 'fluid',
    dests: [{ to: 'fluid Lend GHO', after: 6.96, head: 7.32, d7: 7.41, d30: 7.32, tvl: 38.6e6, swap: 4.1, pair: 'USDS→GHO', proto: 'fluid' }] },
];
function moveCalc(m, d, amt) {
  const share = (amt / (d.tvl + amt)) * 100, pickup = d.after - m.fromRate - (d.swap || 0) / 100;
  return { share, pickup, gain: (amt * pickup) / 100 };
}
function renderMoves() {
  const bps = +$('#thrBps').value || 0, size = +$('#thrSize').value || 0, maxShare = +$('#thrShare').value || 100;
  const eligible = MOVES.map((m, i) => {
    const d = m.dests[m.sel || 0];
    let amt = m.amt ?? m.size, capped = '';
    if (d.proto) { const room = (CAP / 100) * NAV - (byProto[d.proto] || 0); if (room < amt && m.amt == null) { amt = Math.max(0, Math.floor(room / 1000) * 1000); capped = `sized down from ${usdM(m.size)} so ${d.proto} stays inside the ${CAP}% single-protocol cap`; } }
    const c = moveCalc(m, d, amt);
    return { m, i, d, amt, capped, ...c, ok: c.pickup * 100 >= bps && amt >= size && c.share <= maxShare };
  });
  const usdBl = blended(USD), best = 'fluid Lend GHO 7.32%';
  const ok = eligible.filter((x) => x.ok);
  let h = `<div class="cat"><div class="cat-h"><span class="t">USD</span><span class="s"><b>${usdM(STABLES)}</b> · blended <b>${pct(usdBl, 2)}</b> · best permitted ${best} · idle ${usdM(USD.find((p) => p.idle).val)}</span></div>`;
  if (!ok.length) h += '<p class="none">Nothing clears the thresholds in this category. Laggards are noted, not traded.</p>';
  ok.forEach(({ m, i, d, amt, capped, share, gain }) => {
    h += `<div class="mv${m.skip ? ' skip' : ''}" data-i="${i}"><div class="ck"><label><input type="checkbox" data-k="skip" ${m.skip ? 'checked' : ''}> Skip</label><label><input type="checkbox" data-k="appr" ${m.appr ? 'checked' : ''}> Approve</label></div>
    <div><div class="hd">${esc(m.from)}<span class="arw">→</span>${esc(d.to)} <span class="k">(deposit)</span></div>
      <div class="ln">${pct(m.fromRate, 2)} → <b>${pct(d.after, 2)}</b> after dilution (${pct(d.head, 2)} headline) · 7d ${pct(d.d7, 2)} / 30d ${pct(d.d30, 2)} · venue TVL ${usdM(d.tvl)} · our share after ${pct(share)}${d.swap ? ` · swap ${d.pair} <span style="color:var(--good)">${d.swap} bps</span> (CoW quote, netted over 365 d)` : ''}</div>
      <div class="dest">Destination <select data-k="dest">${m.dests.map((x, j) => `<option value="${j}" ${j === (m.sel || 0) ? 'selected' : ''}>${esc(x.to)} · ${pct(x.after, 2)} after</option>`).join('')}</select><small>rates are after this deposit lands and dilutes the venue; the venue's current rate is in brackets</small></div>
      ${d.swap ? `<div class="need">needs a ${d.pair.replace('→', ' → ')} swap ${m.fromRate ? 'between the withdraw and the deposit' : 'first'}</div>` : ''}${capped ? `<div class="need">${capped}</div>` : ''}</div>
    <div class="act"><div class="amt"><input value="${Math.round(amt)}" inputmode="numeric" data-k="amt" aria-label="Amount"><small>+${usd(gain)}/yr</small></div><button class="btn" data-k="go">${d.swap && !m.fromRate ? 'Swap first' : 'Execute'}</button></div></div>`;
  });
  const nAppr = ok.filter((x) => x.m.appr && !x.m.skip).length;
  h += `<div class="cta" style="justify-content:flex-end"><button class="btn" id="bundleBtn" ${nAppr ? '' : 'disabled'}>Build approved moves as one bundle (${nAppr})</button></div></div>`;
  h += `<div class="cat"><div class="cat-h"><span class="t">ETH</span><span class="s"><b>${usdM(ETHV)}</b> · blended <b>${pct(blended(ETH.filter((p) => p.val)), 2)}</b> · best permitted ether.fi weETH 3.73%</span></div><p class="none">Nothing clears the thresholds in this category. Laggards are noted, not traded: Lido wstETH (0.15 ETH at 3.37%) is below the minimum size.</p></div>`;
  h += `<div class="cat"><div class="cat-h"><span class="t">Between categories</span><span class="s">stables ${pct((STABLES / NAV) * 100)} vs target ${TARGET}% · inside the ±${BAND} pt band</span></div><p class="none">No tranche is due: the split is inside its band, so the engine proposes no swap between stablecoins and ETH.</p></div>`;
  $('#moves').innerHTML = h;
  $$('#moves .mv').forEach((card) => {
    const m = MOVES[+card.dataset.i];
    card.addEventListener('change', (e) => { const k = e.target.dataset.k; if (k === 'skip') m.skip = e.target.checked; if (k === 'appr') m.appr = e.target.checked; if (k === 'dest') { m.sel = +e.target.value; } if (k === 'amt') m.amt = Math.max(0, +e.target.value.replace(/[^0-9.]/g, '') || 0); renderMoves(); });
    card.addEventListener('click', (e) => { if (e.target.dataset.k === 'go') { const x = eligible[+card.dataset.i]; openBuild([x]); } });
  });
  const bb = $('#bundleBtn'); if (bb) bb.addEventListener('click', () => openBuild(ok.filter((x) => x.m.appr && !x.m.skip)));
}
['#thrBps', '#thrSize', '#thrShare'].forEach((s) => $(s).addEventListener('input', renderMoves));

function callsFor(x) {
  const amt = Math.round(x.amt).toLocaleString('en-US'), out = [];
  const [proto, ...rest] = x.d.to.split(' '), dest = rest.join(' ');
  if (x.m.fromRate) out.push(`${x.m.from.split(' [')[0]}.redeem(${amt}, receiver = Safe, owner = Safe)`);
  if (x.d.swap) { const [a, b] = x.d.pair.split('→'); out.push(`${a}.approve(CoW vault relayer, ${amt})`, `CoW order: sell ${amt} ${a} for ${b}, limit = quote − 25 bps, receiver = Safe (pre-signed)`); }
  const tok = x.d.pair ? x.d.pair.split('→')[1] : 'USDC';
  out.push(`${tok}.approve(${proto} ${dest}, ${amt})`, `${proto} ${dest}.deposit(${amt} ${tok}, receiver = Safe)`);
  return out;
}
function openBuild(list) {
  const calls = list.flatMap(callsFor), gain = list.reduce((a, x) => a + x.gain, 0);
  const swaps = list.filter((x) => x.d.swap);
  modal(`<h3>Build, simulate, propose</h3>
  <div class="steps"><span class="done">Build</span><span class="done">Roles check</span><span class="done">Simulate</span><span class="done">Swap check</span><span class="on">Propose</span><span>Sign in Safe app</span></div>
  <p class="lead" style="margin:0 0 8px">${list.length} move${list.length > 1 ? 's' : ''} as one Safe transaction through the Roles modifier, as role MANAGER. +${usd(gain)} a year at today's rates.</p>
  <div class="calls">${calls.map((c, i) => `${i + 1}. ${esc(c)}`).join('\n')}</div>
  <ul class="checks" style="margin-top:12px">
    <li><span class="ok"></span><b>Roles</b><span>every call is allowed for MANAGER; receivers are pinned to the Safe</span></li>
    <li><span class="ok"></span><b>Simulation</b><span>succeeds on a mainnet fork · gas ${(190000 + calls.length * 48000).toLocaleString('en-US')} · no revert</span></li>
    <li><span class="ok"></span><b>Balance changes</b><span>only the tokens the moves name; nothing leaves the Safe except into the named venues</span></li>
    <li><span class="ok"></span><b>Approvals</b><span>exact amounts, no unlimited allowance left behind</span></li>
    <li><span class="${swaps.length ? 'ok' : 'ok'}"></span><b>Swap check</b><span>${swaps.length ? swaps.map((x) => `${x.d.pair} quoted at ${x.d.swap} bps, inside the 25 bps green tier`).join('; ') : 'no swap in this bundle'}</span></li>
    <li><span class="ok"></span><b>Policy after</b><span>every limit stays in bounds after the moves land</span></li>
  </ul>
  <div class="cta"><button class="btn" disabled>Propose to the Safe</button><button class="btn white" id="mClose">Back</button></div>
  <p class="fine">In the dashboard, Propose asks for approval in a popup and the proposer bot posts the transaction to the Safe queue; signers confirm in the Safe app. This mockup stops here.</p>`);
  $('#mClose').addEventListener('click', closeModal);
}
function modal(html) { $('#modalBody').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; }
$('#modalX').addEventListener('click', closeModal);
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

/* ---------------- desk ---------------- */
const P = (name, c, l, actions, extra = {}) => ({ name, c, l, actions, ...extra });
const DESK = [
  P('Aave', '#9a8cf0', 'A', ['deposit', 'withdraw', 'claim'], { tokens: ['USDC', 'USDT', 'WETH'], cmd: 'aave' }),
  P('Balancer', '#1D1D1D', 'B', ['join', 'exit']),
  P('Lido', '#e4785e', 'L', ['deposit', 'withdraw', 'claim'], { tokens: ['ETH', 'stETH'] }),
  P('Spark', '#f06b6b', 'S', ['deposit', 'withdraw'], { tokens: ['USDC', 'WETH'] }),
  P('Stader', '#3fa06b', 'S', ['deposit', 'unstake', 'claim'], { tokens: ['ETH'] }),
  P('Compound', '#0f3d2e', 'C', ['deposit', 'withdraw', 'claim'], { tokens: ['USDC'] }),
  P('CoW Swap', '#123d9a', 'C', ['swap', 'twap', 'limit', 'unwrap', 'wrap'], { tokens: ['USDC', 'USDS', 'GHO', 'WETH'], cmd: 'cowswap' }),
  P('Uniswap', '#e0549b', 'U', ['swap']),
  P('StakeWise', '#2b2f45', 'S', ['stake', 'harvest', 'mint', 'burn', 'unstake', 'claim', 'stake-and-mint'], { tokens: ['ETH'] }),
  P('Sky', '#e86aa6', 'S', ['withdraw', 'redeem', 'deposit'], { tokens: ['USDS', 'USDC'] }),
  P('Origin', '#2f6ae0', 'O', ['swap', 'withdraw', 'claim']),
  P('Merkl', '#232a3d', 'M', ['claim'], { tokens: ['GHO', 'USDC', 'USD3'] }),
  P('Fluid', '#2563eb', 'F', ['deposit', 'withdraw', 'claim'], { tokens: ['USDC', 'GHO'], vaults: { USDC: ['fUSDC'], GHO: ['fGHO'] } }),
  P('Morpho', '#2470ff', 'M', ['deposit', 'withdraw', 'redeem'], { tokens: ['USDC', 'WETH'], vaults: { USDC: ['Steakhouse USDC', 'Gauntlet USDC Prime', 'Steakhouse High Yield USDC'], WETH: ['Gauntlet WETH Prime'] } }),
  P('ether.fi', '#7b6bd6', 'E', ['wrap', 'unwrap', 'deposit', 'withdraw', 'claim'], { tokens: ['ETH', 'eETH', 'weETH'] }),
  P('Aave Horizon', '#4b4b4b', 'A', ['deposit', 'withdraw'], { tokens: ['RLUSD', 'USDC'] }),
  P('Pendle', '#333', 'P', ['buy', 'sell', 'redeem']),
  P('Treasury wallet', '#5b8def', 'T', ['transfer'], { tokens: ['USDC', 'WETH'], vaults: { USDC: ['to the operations Safe'], WETH: ['to the operations Safe'] } }),
];
const BAL = { USDC: 443000, USDT: 0, WETH: 12.4, ETH: 3.1, USDS: 0, GHO: 0, stETH: 0, COMP: 8.38, eETH: 0, weETH: 3400, RLUSD: 0, USD3: 217.8 };
const ACT = { deposit: 'Supply from the Safe', withdraw: 'Back to the Safe', claim: 'Rewards to the Safe', swap: 'Sell one token for another', stake: 'Stake ETH', unstake: 'Enter the exit queue', redeem: 'Redeem shares', wrap: 'Wrap', unwrap: 'Unwrap', transfer: 'Between the fund’s own Safes', join: 'Add liquidity', exit: 'Remove liquidity', twap: 'Split over time', limit: 'At a price' };
const desk = {};
function crumb(t, s) { return `<span class="crumb">${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span>`; }
function renderDesk() {
  const p = DESK.find((x) => x.name === desk.p);
  const parts = [];
  if (p) parts.push(`<span class="crumb"><span class="ico" style="background:${p.c};width:18px;height:18px;font-size:9px">${p.l}</span>${esc(p.name)}</span>`);
  if (desk.a) parts.push(crumb(desk.a[0].toUpperCase() + desk.a.slice(1), ACT[desk.a]));
  if (desk.t) parts.push(crumb(`${desk.t} (${(BAL[desk.t] || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`));
  if (desk.amt) parts.push(crumb(desk.amt));
  if (desk.v) parts.push(crumb(desk.v));
  let h = `<div class="desk-intent"><div class="t">Building for Fund A</div><div class="s">${parts.length ? parts.join('') + ' <button class="lnk" id="dReset">start over</button>' : '<span class="muted">Pick a protocol to begin.</span>'}</div></div>`;
  if (!p) {
    h += `<div class="desk-step"><div class="n">Select a protocol:</div><div class="protos">${DESK.map((x) => `<button class="proto" data-p="${esc(x.name)}"><span class="ico" style="background:${x.c}">${x.l}</span><span><b>${esc(x.name)}</b><small>${x.actions.join(' · ')}</small></span></button>`).join('')}</div></div>`;
  } else if (!desk.a) {
    h += `<div class="desk-step"><div class="n">Action<small>what the Roles allow at ${esc(p.name)}</small></div><div class="chips">${p.actions.map((a) => `<button class="chip" data-a="${a}">${a}<small>${ACT[a] || ''}</small></button>`).join('')}</div></div>`;
  } else if (!desk.t) {
    const toks = p.tokens || ['USDC', 'WETH'];
    h += `<div class="desk-step"><div class="n">Token<small>filtered by the Safe's balances</small></div><div class="chips">${toks.map((t) => `<button class="chip" data-t="${t}" ${BAL[t] || desk.a !== 'deposit' ? '' : 'disabled style="opacity:.45"'}>${t}<small>${(BAL[t] || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</small></button>`).join('')}</div></div>`;
  } else if (!desk.amt) {
    h += `<div class="desk-step"><div class="n">Amount</div><div><div class="chips">${['all', '50%', '25%'].map((a) => `<button class="chip" data-amt="${a}">${a}</button>`).join('')}</div><div class="chips" style="margin-top:8px"><input id="dAmt" class="mono" placeholder="or type an amount" style="border:1px solid var(--hair);border-radius:10px;padding:7px 12px;width:200px"> <button class="btn white" id="dAmtGo">Use</button></div></div></div>`;
  } else if (p.vaults && !desk.v) {
    const vs = p.vaults[desk.t] || [];
    h += `<div class="desk-step"><div class="n">${desk.a === 'transfer' ? 'Destination' : 'Vault or market'}<small>only the ones the Roles permit</small></div><div class="chips">${vs.map((v) => `<button class="chip" data-v2="${esc(v)}">${esc(v)}</button>`).join('')}</div></div>`;
  } else {
    const cmd = `${p.cmd || p.name.toLowerCase().replace(/[^a-z]/g, '')} ${desk.a} ${desk.amt} ${desk.t}${desk.v ? ' ' + desk.v.toLowerCase() : ''}`;
    h += `<div class="desk-step"><div class="n">Command<small>as the bot reads it</small></div><div><span class="desk-cmd">${esc(cmd)}</span>
      <div class="cta"><button class="btn" id="dBuild">Build &amp; simulate</button><button class="btn white" id="dReset2">Start over</button></div>
      <p class="fine">Build runs the bot's builders and permission engine, then a fork simulation. Proposing stays behind your approval in the popup; signers confirm in the Safe app.</p>
      <div id="dSim"></div></div></div>`;
  }
  $('#desk').innerHTML = h;
  const on = (sel, fn) => $$(sel, $('#desk')).forEach((b) => b.addEventListener('click', () => { fn(b); renderDesk(); }));
  on('[data-p]', (b) => (desk.p = b.dataset.p)); on('[data-a]', (b) => (desk.a = b.dataset.a)); on('[data-t]', (b) => (desk.t = b.dataset.t));
  on('[data-amt]', (b) => (desk.amt = b.dataset.amt)); on('[data-v2]', (b) => (desk.v = b.dataset.v2));
  on('#dReset', () => Object.keys(desk).forEach((k) => delete desk[k])); on('#dReset2', () => Object.keys(desk).forEach((k) => delete desk[k]));
  const go = $('#dAmtGo'); if (go) go.addEventListener('click', () => { const v = $('#dAmt').value.trim(); if (v) { desk.amt = v; renderDesk(); } });
  const bd = $('#dBuild'); if (bd) bd.addEventListener('click', () => {
    const t = desk.t, n = desk.amt === 'all' ? BAL[t] : desk.amt.endsWith('%') ? (BAL[t] * parseFloat(desk.amt)) / 100 : +desk.amt;
    const nf = (n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }), tgt = desk.v || p.name;
    $('#dSim').innerHTML = `<div class="sim"><ul class="checks">
      <li><span class="ok"></span><b>Built</b><span>${['deposit', 'stake', 'swap', 'wrap', 'join'].includes(desk.a) ? `2 calls: ${t}.approve(${esc(tgt)}, ${nf}); ${esc(tgt)}.${desk.a}(${nf} ${t})` : `1 call: ${esc(tgt)}.${desk.a}(${nf} ${t})`}</span></li>
      <li><span class="ok"></span><b>Roles</b><span>allowed for MANAGER · receiver must be the Safe (avatar)</span></li>
      <li><span class="ok"></span><b>Simulation</b><span>success on a mainnet fork · gas 238,114</span></li>
      <li><span class="ok"></span><b>Balance change</b><span>−${nf} ${t} from the Safe, vault shares to the Safe</span></li>
    </ul><div class="cta"><button class="btn" disabled>Propose to the Safe</button></div><p class="fine">Disabled in this mockup. In the dashboard this opens the approval popup, then the bot proposes.</p></div>`;
  });
}

/* ---------------- Safe queue ---------------- */
function renderQueue() {
  $('#queue').innerHTML = `<div class="desk-intent"><div class="t">In the Safe queue · Main Safe · threshold 2 of 3</div></div>
  <div class="q"><div class="q-h"><div class="t">Nonce 1025 · morpho deposit 443,000 USDC steakhouse usdc<small>proposed by the bot from the desk · 14 minutes ago · through the Roles modifier as MANAGER</small></div>
    <div class="sigs"><i class="on"></i><i></i><i></i>&nbsp;1 of 2 signatures</div></div>
    <div class="cta"><button class="btn" id="qRev">Review</button><button class="btn white" data-toast="Re-runs the fork simulation against the latest block.">Simulate again</button><button class="btn white" data-toast="Signing happens in the Safe app or with a hardware wallet; nothing signs from this mockup.">Sign</button><button class="btn ghost" data-toast="Only the proposer (the bot) may delete a queued transaction. Disabled in this mockup.">Delete</button></div>
    <div class="q-body" id="qBody">
      <div><h4>Decoded calls</h4><div class="calls" style="margin-top:0">1. USDC.approve(Steakhouse USDC vault, 443,000.00)
2. Steakhouse USDC.deposit(443,000.00 USDC, receiver = Safe)
   wrapped in Roles.execTransactionWithRole(role MANAGER)
   value 0 ETH · operation CALL (no delegatecall)</div>
        <h4 style="margin-top:12px">Balance changes in the simulation</h4>
        <table class="bal"><tr><td>USDC</td><td class="r num neg">−443,000.00</td></tr><tr><td>steakUSDC</td><td class="r num pos">+425,961.54</td></tr><tr><td>ETH (gas, paid by the executor)</td><td class="r num">0</td></tr></table></div>
      <div><h4>Security review</h4><ul class="checks">
        <li><span class="ok"></span><b>Roles</b><span>both calls allowed for MANAGER</span></li>
        <li><span class="ok"></span><b>Receiver</b><span>pinned to the Safe by a condition</span></li>
        <li><span class="ok"></span><b>Approval</b><span>exact amount, to a permitted vault</span></li>
        <li><span class="ok"></span><b>Simulation</b><span>success · gas 238,114</span></li>
        <li><span class="ok"></span><b>Delegatecall</b><span>none · no ETH sent</span></li>
        <li><span class="wa"></span><b>Policy after</b><span>morphoVaults rises to ${pct(((byProto.morphoVaults + 443000) / NAV) * 100)} of NAV, near the ${CAP}% cap</span></li></ul>
        <div class="flag w">Near a limit, not over it: signers see this before they open the Safe app.</div>
        <div class="flag g">Same calldata as the desk built; hash matches the Safe service.</div></div>
    </div></div>
  <div class="q"><div class="fine" style="margin:0">Recently executed: fluid withdraw 700000 USDC fusdc (executed at nonce 1023) · cowswap swap 1748323 USDC SYRUPUSDC (executed at nonce 1024)</div></div>`;
  $('#qRev').addEventListener('click', () => { const b = $('#qBody'); b.hidden = !b.hidden; });
}

/* ---------------- permissions ---------------- */
const SEL = { approve: '0x095ea7b3', deposit: '0x6e553f65', withdraw: '0xb460af94', redeem: '0xba087652', supply: '0x617ba037', aaveWithdraw: '0x69328dec', submit: '0xa1903eab', buyGem: '0x8d7ef9bb', sellGem: '0x95991276' };
const PERM = [
  { n: 'Morpho', k: 14, acts: 'deposit · withdraw · approve', main: 'dep', assets: ['USDC', 'WETH', 'steakUSDC', 'gtUSDCp', 'gtWETH'],
    fns: [['deposit', 'deposit(uint256,address)', SEL.deposit, 'Lets the Safe deposit into the vault, shares paid to the Safe only.', 'receiver must be the Safe (avatar)'], ['withdraw', 'withdraw(uint256,address,address)', SEL.withdraw, 'Lets the Safe withdraw from the vault back to itself.', 'receiver and owner must be the Safe'], ['redeem', 'redeem(uint256,address,address)', SEL.redeem, 'Lets the Safe redeem vault shares for the underlying.', 'receiver and owner must be the Safe']] },
  { n: 'Aave v3', k: 10, acts: 'deposit · withdraw · claim +1', main: 'dep', addr: '0x8787…4E2', assets: ['USDC', 'USDT', 'WETH', 'osETH'],
    fns: [['supply', 'supply(address,uint256,address,uint16)', SEL.supply, 'Lets the Safe supply a listed asset to the pool.', 'asset must be one of USDC, USDT, WETH, osETH; onBehalfOf must be the Safe'], ['withdraw', 'withdraw(address,uint256,address)', SEL.aaveWithdraw, 'Lets the Safe withdraw its supply back to itself.', 'to must be the Safe']] },
  { n: 'Compound v3', k: 6, acts: 'deposit · withdraw · claim +2', main: 'dep', assets: ['USDC', 'COMP'] },
  { n: 'Fluid', k: 5, acts: 'deposit · withdraw · claim +1', main: 'dep', assets: ['USDC', 'GHO', 'fUSDC', 'fGHO'] },
  { n: 'Sky', k: 3, acts: 'swap · approve', main: 'swp', addr: '0xa188…f98c', assets: ['USDC', 'USDS', 'sUSDS'],
    fns: [['buyGem', 'buyGem(address,uint256)', SEL.buyGem, 'Lets the Safe swap USDS for USDC one-to-one through the Sky peg module, paid to the Safe only.', 'usr must be the Safe (avatar)'], ['sellGem', 'sellGem(address,uint256)', SEL.sellGem, 'Lets the Safe swap USDC for USDS one-to-one through the Sky peg module, paid to the Safe only.', 'usr must be the Safe (avatar)']] },
  { n: 'Spark', k: 6, acts: 'deposit · withdraw · approve', main: 'dep', assets: ['USDC', 'WETH', 'wstETH'] },
  { n: 'StakeWise', k: 1, acts: 'deposit · stake · unstake +2', main: 'stk', assets: ['ETH', 'osETH'] },
  { n: 'Lido', k: 2, acts: 'stake · unstake · claim +1', main: 'stk', addr: '0xae7a…fE84', assets: ['ETH', 'stETH', 'wstETH'],
    fns: [['stake', 'submit(address)', SEL.submit, 'Lets the Safe stake ETH for stETH.', 'may send ETH; referral is free']] },
  { n: 'ether.fi', k: 5, acts: 'withdraw · stake · unstake +4', main: 'stk', assets: ['ETH', 'eETH', 'weETH'] },
  { n: 'Stader', k: 3, acts: 'deposit · unstake · claim +1', main: 'stk', assets: ['ETH', 'ETHx'] },
  { n: 'Rocket Pool', k: 1, acts: 'deposit', main: 'stk', assets: ['ETH', 'rETH'] },
  { n: 'Aave Horizon', k: 2, acts: 'deposit · withdraw · approve', main: 'dep', assets: ['RLUSD', 'USDC'] },
  { n: 'Maple', k: 2, acts: 'deposit · request redeem', main: 'dep', assets: ['USDC', 'syrupUSDC'] },
  { n: 'CoW Swap', k: 2, acts: 'swap · approve · presign', main: 'swp', assets: ['USDC', 'USDS', 'GHO', 'WETH', 'RLUSD', 'syrupUSDC'] },
  { n: 'Merkl', k: 1, acts: 'claim', main: 'clm', assets: ['GHO', 'USDC', 'USD3'] },
  { n: 'Uniswap v3', k: 2, acts: 'collect fees · swap', main: 'swp', assets: ['WETH', 'USDC'] },
];
PERM.forEach((p) => { if (!p.fns) p.fns = p.acts.split(' · ').filter((a) => !/^\+|approve/.test(a)).map((a) => [a.replace(/ \+\d+$/, ''), '', '', `Lets the Safe ${a.replace(/ \+\d+$/, '')} at ${p.n}.`, 'receiver must be the Safe (avatar)']); p.f = p.fns.length + p.k * 2; });
const COL = { dep: '#5b8def', swp: '#a77bf3', stk: '#3fbf8f', clm: '#e7b05a' };
let permSel = null, permMode = 'map';
function renderPerm() {
  const q = $('#permAsset').value.trim().toLowerCase().split(/[ ,]+/).filter(Boolean);
  const match = (p) => !q.length || q.some((t) => p.assets.some((a) => a.toLowerCase().includes(t)));
  const contracts = PERM.reduce((a, p) => a + p.k, 0), fns = PERM.reduce((a, p) => a + p.f, 0);
  $('#permKpis').innerHTML = `<div class="kpi"><div class="t">Protocols in the Roles ${ci('Protocols the role may call.')}</div><div class="v">${PERM.length}</div><div class="d">Main · Ethereum</div></div>
    <div class="kpi"><div class="t">Contracts the role may call ${ci('Targets scoped in the Roles.')}</div><div class="v">${contracts}</div><div class="d">every function named</div></div>
    <div class="kpi"><div class="t">Functions allowed ${ci('Function scopes across all targets.')}</div><div class="v">${fns}</div><div class="d">${Math.round(fns * 0.62)} with conditions · ${fns - Math.round(fns * 0.62)} with any arguments</div></div>
    <div class="kpi"><div class="t">Role and modifier ${ci('The role the desk acts with and the Roles modifier it goes through.')}</div><div class="v">MANAGER</div><div class="d">Roles modifier <span class="mono" style="color:var(--link);text-decoration:underline">0x0d1e…5eed</span></div></div>`;
  $('#permMap').hidden = permMode !== 'map'; $('#permSide').hidden = permMode !== 'map'; $('#permList').hidden = permMode !== 'list';
  if (permMode === 'list') {
    $('#permList').innerHTML = `<table class="tbl"><thead><tr><th>Protocol</th><th>Function</th><th>Selector</th><th>What it lets the Safe do</th><th>Conditions</th><th>ETH</th><th>Delegatecall</th></tr></thead><tbody>${PERM.filter(match).flatMap((p) => p.fns.map((f) => `<tr><td>${esc(p.n)}</td><td class="mono">${esc(f[1] || f[0])}</td><td class="mono muted">${f[2] || '–'}</td><td>${esc(f[3])}</td><td class="muted">${esc(f[4])}</td><td>${f[4].includes('send ETH') ? 'yes' : 'no'}</td><td>no</td></tr>`)).join('')}</tbody></table>`;
    return;
  }
  const n = PERM.length, H = 70 + n * 52, ay = H / 2;
  let g = `<rect x="22" y="${ay - 40}" width="176" height="80" rx="10" fill="#22262e" stroke="#e7e9ee"/><text x="38" y="${ay - 14}" fill="#fff" font-size="13" font-weight="600">Avatar Safe</text><text x="38" y="${ay + 4}" fill="#9aa3b2" font-size="10.5">Main · Ethereum</text><text x="38" y="${ay + 18}" fill="#9aa3b2" font-size="10" font-family="Consolas,monospace">0x5afe…a11c</text><text x="38" y="${ay + 32}" fill="#cfd4dc" font-size="10.5">role MANAGER</text>`;
  PERM.forEach((p, i) => {
    const y = 36 + i * 52, cy = y + 22, m = match(p), c = COL[p.main];
    g += `<path d="M198 ${ay} C 330 ${ay}, 330 ${cy}, 470 ${cy}" fill="none" stroke="${c}" stroke-width="${permSel === i ? 2.6 : 1.3}" opacity="${m ? 0.9 : 0.18}"/>`;
    g += `<text x="462" y="${cy - 4}" fill="#e7e9ee" font-size="10.5" text-anchor="end" opacity="${m ? 1 : 0.3}" paint-order="stroke" stroke="#14161b" stroke-width="4">${esc(p.acts)}</text>`;
    g += `<g class="nd${permSel === i ? ' on' : ''}${m ? '' : ' dim'}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(p.n)}"><rect x="470" y="${y}" width="290" height="44" rx="8" ${m ? '' : 'stroke-dasharray="4 3"'}/><rect x="470" y="${y}" width="3" height="10" fill="${c}"/><text x="486" y="${y + 19}" fill="#fff" font-size="12.5" font-weight="600">${p.k > 1 ? '▸ ' : ''}${esc(p.n)}</text><text x="486" y="${y + 34}" fill="#9aa3b2" font-size="10.5">${p.k > 1 ? `${p.k} contracts · click to open` : `${p.n} contract · click to open`}</text></g>`;
  });
  $('#permMap').innerHTML = `<svg viewBox="0 0 780 ${H}" role="img" aria-label="Roles permissions map">${g}</svg>`;
  $$('#permMap .nd').forEach((el) => { const f = () => { permSel = +el.dataset.i; renderPerm(); }; el.addEventListener('click', f); el.addEventListener('keydown', (e) => { if (e.key === 'Enter') f(); }); });
  if (permSel == null) { $('#permSide').innerHTML = `<p>Click a line or a box for the functions the role may call there, their selectors and conditions. A box marked ▸ opens into its contracts or markets.</p><p class="fine">Lines are coloured by the main action (deposit blue, swap violet, staking green, claim amber); dashed boxes and faint lines are outside the asset filter.</p>`; return; }
  const p = PERM[permSel], c = COL[p.main], tag = { dep: 'dep', stk: 'stk' }[p.main] || '';
  $('#permSide').innerHTML = `<h4><span class="rag" style="background:${c}"></span>${esc(p.n)}${p.addr ? ` <span class="mono" style="font-weight:400;font-size:12px">${p.addr}</span>` : ''}</h4>
    <dl class="kv"><dt>Protocol</dt><dd>${esc(p.n)}</dd><dt>Contracts</dt><dd>${p.k}</dd><dt>Chain</dt><dd>Ethereum</dd><dt>Approvals to it</dt><dd>${p.assets.slice(0, 3).join(', ')}</dd><dt>Scope</dt><dd>only the functions below; ${p.fns.length} with conditions on the arguments</dd><dt>Role</dt><dd>MANAGER · modifier <span class="mono" style="color:var(--link)">0x0d1e…5eed</span></dd></dl>
    ${p.fns.map((f) => `<div class="fn"><div class="h"><span class="act-tag ${tag}">${p.main === 'swp' ? 'swap' : p.main === 'stk' ? 'stake' : p.main === 'clm' ? 'claim' : 'deposit'}</span><b>${esc(f[0])}</b>${f[2] ? `<code>${f[2]}</code>` : ''}</div><p>${esc(f[3])}</p>${f[1] ? `<code>${esc(f[1])}</code>` : ''}<div class="fine" style="margin-top:4px">Arguments: <b style="color:var(--ink)">conditions on the arguments</b> · Send ETH: <b style="color:var(--ink)">${f[4].includes('send ETH') ? 'yes' : 'no'}</b> · Delegatecall: <b style="color:var(--ink)">no</b></div><div class="cond">${esc(f[4])}</div></div>`).join('')}`;
}
$('#permAsset').addEventListener('input', renderPerm);
$$('[data-pm]').forEach((b) => b.addEventListener('click', () => { permMode = b.dataset.pm; $$('[data-pm]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); renderPerm(); }));

/* ---------------- boot ---------------- */
renderHero(); renderPerf($('#perfEth'), 'eth'); renderPerf($('#perfUsd'), 'usd'); renderLadder(); renderLimits();
sleeve($('#sleeveUsd'), 'USD', USD, STABLES); sleeve($('#sleeveEth'), 'ETH', ETH, ETHV, true); sleeve($('#sleeveRewards'), 'Rewards', REWARDS, REW, false, true);
renderMoves(); renderDesk(); renderQueue(); renderPerm();
const params = new URLSearchParams(location.search), v0 = params.get('view');
const target = location.hash.slice(1);
const inExec = target && document.getElementById(target)?.closest('.view')?.dataset.view === 'execution';
setView(v0 === 'execution' || inExec ? 'execution' : 'holdings', target || null);
if (params.get('perm')) { permSel = +params.get('perm'); renderPerm(); }
if (params.get('desk')) { Object.assign(desk, JSON.parse(params.get('desk'))); renderDesk(); }
})();
