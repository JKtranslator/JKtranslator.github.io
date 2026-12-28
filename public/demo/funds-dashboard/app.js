/* Funds dashboard mockup. Sample data for an illustrative fund; no network calls. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const usd = (v) => (v < 0 ? '−$' : '$') + Math.round(Math.abs(v)).toLocaleString('en-US');
const usdM = (v) => { const a = Math.abs(v), s = v < 0 ? '−$' : '$'; return a >= 1e9 ? s + (a / 1e9).toFixed(2) + 'B' : a >= 1e6 ? s + (a / 1e6).toFixed(2) + 'M' : a >= 1e3 ? s + Math.round(a / 1e3) + 'k' : s + Math.round(a); };
const signed = (v) => (v >= 0 ? '+' : '') + usd(v);
const pct = (v, d = 1) => (v == null || !isFinite(v) ? 'n/a' : v.toFixed(d) + '%');
const ethAmt = (v) => (v < 1 ? v.toFixed(4) : v.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })) + ' ETH';
const ci = (t) => `<i class="ci" title="${esc(t)}">i</i>`;
const card = (t, v, f, cls = '', tip = '') => `<div class="card ${cls}" ${tip ? `title="${esc(tip)}"` : ''}><div class="t">${t}</div><div class="v">${v}</div><div class="f">${f}</div></div>`;
const th = (label, tip, cls = '') => `<th class="${cls}">${label}${tip ? ci(tip) : ''}</th>`;

/* ---------------- theme ---------------- */
$('#themeBtn').addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t); } catch (e) {}
  rerenderCharts();
});

/* ---------------- section explainers ---------------- */
const WHY = {
  houseSection: ['A desk running several mandates can be diversified fund by fund and still concentrated as a firm: four books in the same vault are one exposure if that vault fails. This view adds every fund together, so concentration is judged where the operational risk actually sits.', [['House total and share', 'how much of everything managed sits in one protocol, asset or issuer'], ['By fund', 'which mandates carry the exposure, so a protocol event maps straight to the clients to call'], ['Issuer and layer', 'dependencies that cut across protocols: a stablecoin issuer, a liquid-staking token, a vault curator']]],
  heroSection: ['The one screen a portfolio manager reads first: is the fund earning what its mandate asks, is the floor safe, is anything idle. Every figure links to a section below that explains it.', [['Month-to-date return vs benchmark', 'time-weighted, so deposits and withdrawals do not distort it'], ['Blended yields by sleeve', 'stablecoins in dollars, ETH in ETH, each against its own leg'], ['Floor and allocation bar', 'how far the stablecoin sleeve sits above the floor the policy makes senior to everything'], ['Not earning', 'idle cash and unclaimed rewards: the cheapest yield to recover']]],
  liveSection: ['A snapshot is only as good as its age. The live read re-marks every position hourly from three independent sources and shows how far the book has moved since the stored run, so nobody trades on stale numbers.', [['Drift vs stored snapshot', 'over 2% means re-run before deciding anything'], ['On-chain reads agree', 'two nodes, same block: the balances are what the chain says'], ['Idle and in-flight', 'cash at 0% and money sitting in withdrawal queues']]],
  navSection: ['Net asset value is the number every report, fee and limit hangs from, so it is reconciled before it is used: the portfolio API, the Safe and Etherscan must tie within 1% or the run stops.', [['NAV (book)', 'the reconciled figure, with the gap to the provider'], ['Reconciliation', 'ties within tolerance, or STOP: the pipeline halts'], ['Unpriced positions', 'anything no feed prices is shown, never silently counted at 0%']]],
  perfSection: ['Clients pay for the yield the venue choices generate, not for ETH going up. Performance is measured the way the monthly reports publish it, against the benchmark the mandate defines, with the price effect removed.', [['Excess, gross and net', 'what the desk added over the benchmark, before and after the management fee'], ['Tracking error and information ratio', 'how far the book strays from the benchmark, and whether it pays'], ['Attribution', 'selection, idle drag and weights: why the return differs, not only by how much'], ['Weekly summary', 'the same numbers as text for the client note, so prose and table never disagree']]],
  ylSection: ['A blended number can hide a laggard. Each position is drawn against the same benchmark, the same way, day by day, so a venue that has drifted below its peers is visible before it costs a month of yield.', [['Days above and below', 'counted only on days both lines have a figure'], ['Net of fee line', 'whether the client is ahead after paying the manager'], ['90-day average', 'the level the rebalancing engine compares against']]],
  incomeSection: ['Performance is relative and moves with the market; income is the carry underneath it. Measured from each receipt token\'s own share rate on chain, it is what the book actually accrued, with no benchmark and no price effect.', [['Run-rate', 'book APY times book: what a year at today\'s rates earns'], ['Accrued', 'exact, read from share rates sampled hourly'], ['vs benchmark (bps)', 'which venues carry the excess and which drag it']]],
  compSection: ['Where the money sits, at a glance: the split by asset group and by protocol, before the limits turn it into pass or fail.', [['Asset groups', 'stablecoins, ETH and rewards as a share of NAV'], ['Protocols', 'the largest exposures, the first place to look for concentration']]],
  riskSection: ['The balance sheet as a risk officer reads it: liquidity, concentration, market risk, monitoring and controls, each scored green, amber or red against the fund\'s risk appetite.', [['Floor coverage and runway', 'instant stablecoins against the floor and against monthly spend'], ['HHI and top-3', 'concentration across protocols'], ['1-day VaR', 'the ETH sleeve\'s 95% one-day loss'], ['Exit coverage, early warnings', 'from the monitoring sidecar: can the fund leave its worst venue, and is anything flashing']]],
  ladderSection: ['Yield is only worth having if the money can come back when the policy needs it. The ladder groups every position by how long an exit takes, using live venue liquidity where it can be read.', [['T+0 share of NAV', 'cash within the same block, the first line of defence'], ['Live vs typical waits', 'live figures are read on chain; typical ones are labelled as such'], ['Partly liquid', 'venues where the position is larger than the free liquidity']]],
  limitsSection: ['Every limit in the investment policy and the desk\'s own rules, measured against the live book, with the dollars of room left. It turns "are we compliant" into "how much more can we do".', [['Utilisation', 'amber from 90% of a limit, red at a breach'], ['Headroom', 'the move size the limit still allows'], ['To rebalance', 'what a trade must move to clear a breach']]],
  excSection: ['A breach that nobody acknowledges is a control failure. The register keeps each exception from first sight to resolution, with who looked and when, so audits read a history, not a screenshot.', [['First and last seen', 'how long an exception has been open'], ['Acknowledged', 'who reviewed it and the note they left'], ['Kind', 'policy, internal rule, exit, data or a queued transaction']]],
  stressSection: ['Limits are checked today; stress asks what happens tomorrow. Each scenario is plain arithmetic on the book, so the outcome can be checked by hand.', [['NAV and stables after the shock', 'how much of the book survives'], ['Instant cash (T+0)', 'whether the fund can still pay out'], ['Floor gap and the limit that moves', 'which rule would break first']]],
  policySection: ['The mandate rule by rule, as the run checked it: the evidence a client or auditor asks for, in the order the policy writes it.', [['Status per rule', 'in bounds, near or breach'], ['Detail', 'the figure behind each verdict']]],
  dqSection: ['Every number on the page has an age and a source. Data quality shows both, so a stale feed is seen before it misleads a decision.', [['Snapshot and live ages', 'how old the book is'], ['APY sources', 'live feeds vs fallbacks'], ['Stale positions', 'anything still marked at the stored value']]],
  movedSection: ['A reviewer who saw yesterday\'s run only needs what changed. This list is the diff: positions, rates, limits and flags that moved since the previous run.', [['Value and rate changes', 'the largest moves first'], ['New flags', 'anything that appeared or cleared']]],
  flagsSection: ['Things the pipeline noticed and could not resolve on its own. Each flag is a question for a person, not an action.', [['Severity', 'information, check, or stop'], ['Where to look', 'each flag names the section that explains it']]],
  stratSection: ['The working table of the desk: every venue the Roles permit, held or not, with its live rate, so a better home for the money is visible next to where it sits now.', [['APY with its source', 'vaults.fyi, DeFiLlama or realised yield, labelled'], ['MTD yield', 'what each position earned this month'], ['Venue risk columns', 'share of the pool, 30-day TVL change, exit coverage, rating and open alerts']]],
  movesSection: ['The rebalancing engine. It matches idle balances and laggards to the best venue the Roles permit, prices the rate after the fund\'s own deposit dilutes it, nets the swap cost, and sizes every move inside the venue ceiling and the protocol cap. You set the thresholds; it never moves money on its own.', [['Rate after dilution', 'r × TVL ÷ (TVL + the deposit), never the headline'], ['Pickup and yearly gain', 'net of swap cost over 365 days'], ['Share of venue after', 'kept under the ceiling you set'], ['Recommendation', 'the plan written up, ready to share for approval']]],
  rewardsSection: ['Unclaimed rewards earn nothing. Claiming, swapping to USDC and redeploying is one bundle, built and checked like any other move.', [['Claimable value', 'by distributor and token'], ['Sweep', 'swap to USDC on a DEX aggregator, then deposit in the best permitted venue']]],
  deskSection: ['Not every transaction comes from the engine. The desk is the proposer bot\'s build wizard on the page: any action the Roles allow, filtered by the Safe\'s balances, through the same build, Roles check and fork simulation before anything is proposed.', [['Command', 'the exact instruction the bot reads, so the page and the chat build the same thing'], ['Build result', 'calls, Roles verdict, simulated balance change and gas'], ['Propose', 'only after a person approves; signers confirm in the Safe app']]],
  safeSection: ['The last line of defence before a signature. Each queued transaction is decoded call by call, checked against the Roles and the policy, and simulated, so signers know exactly what they approve. A transaction can pass the Roles and still break the policy: the review says so before anyone signs.', [['Decoded calls', 'nested calls in plain names, not hex'], ['Security review', 'Roles, receiver, approvals, delegatecall, value sent, policy after'], ['Verdict', 'sign, or do not sign with the reason'], ['Signatures vs threshold', 'and the Safe tx hash computed independently']]],
  swapSection: ['Swaps go through a DEX aggregator, restricted to the token pairs the Roles permit. The quote, fee and slippage are shown before anything is built, and the order is pre-signed by the Safe, never by a hot key.', [['Expected and minimum received', 'after the aggregator\'s dynamic slippage'], ['Fee and price impact', 'what the trade costs against the market'], ['Permitted pairs', 'tokens outside the Roles cannot be selected']]],
  execSection: ['What was planned and what happened should read the same way. The executed report is written from the chain in the recommendation\'s own shape, so a client can compare the plan with the outcome line by line.', [['Moves and rotations', 'with the yield before and after'], ['Swaps against their quote', 'execution cost per order'], ['Source of each transaction', 'the bot, this page, or the Safe UI directly']]],
  permSection: ['The Roles modifier is what makes delegated management safe: the manager role can only call the functions, on the contracts, with the arguments the client approved. The map makes that permission set readable.', [['Protocols, contracts, functions', 'the size of what the role may do'], ['Conditions in words', 'for example "receiver must be the Safe"'], ['Send ETH and delegatecall', 'the two flags that matter most for safety']]],
  tcaSection: ['Execution quality closes the loop: every aggregator order the desk proposed, its quote and its fill. Over time it shows whether swaps cost what the plan assumed.', [['Fill vs quote', 'in basis points, positive is better than quoted'], ['Median and worst', 'the typical cost and the outlier'], ['Status', 'filled, expired or cancelled']]],
};
for (const [id, [why, metrics]] of Object.entries(WHY)) {
  const h2 = document.querySelector(`#${id} > h2`); if (!h2) continue;
  h2.insertAdjacentHTML('afterend', `<details class="why" open><summary>Why it matters · what to read</summary><div class="why-body"><div><h4>Why it matters</h4><p>${esc(why)}</p></div><div><h4>What to read</h4><ul>${metrics.map(([m, d]) => `<li><b>${esc(m)}</b> — ${esc(d)}</li>`).join('')}</ul></div></div></details>`);
}

/* ---------------- sample book ---------------- */
const ETH_PX = 1512.4;
const USD = [
  { proto: 'fluid', venue: 'Lend USDC [USDC]', sym: 'fUSDC', val: 10214330, apy: 6.42, src: 'vaults.fyi', mtd: 14080, risk: [3.1, 4.2, 2.0, 'A', 0], exit: { w: 'T0', mech: 'redeem the fToken against Liquidity Layer free liquidity', wait: 'instant · free liquidity 2.0× the position', chip: 'live', note: 'on-chain free liquidity · 15:34 UTC' } },
  { proto: 'morphoVaults', venue: 'Steakhouse USDC [steakUSDC]', sym: 'steakUSDC', val: 5912000, apy: 5.91, src: 'vaults.fyi', mtd: 7520, risk: [1.4, 2.8, 3.1, 'A', 0], exit: { w: 'T0', mech: 'vault redeem, adapter liquidity', wait: 'instant while adapters liquid', chip: 'typical', note: 'typical figure' } },
  { proto: 'maple', venue: 'Syrup USDC [syrupUSDC]', sym: 'syrupUSDC', val: 5310500, apy: 6.74, src: 'vaults.fyi', mtd: 7790, risk: [0.3, 6.1, 1.6, 'B', 0], exit: { w: 'T0', mech: "Maple's withdrawal queue, processed from the pool's strategies; or sell syrup on a DEX aggregator", wait: 'instant (queue processed in minutes)', chip: 'live', note: 'withdrawal queue · 16:19 UTC' } },
  { proto: 'morphoVaults', venue: 'Gauntlet USDC Prime [gtUSDCp]', sym: 'gtUSDCp', val: 3180400, apy: 3.97, src: 'vaults.fyi', mtd: 2740, risk: [0.9, -3.4, 4.0, 'A', 0], exit: { w: 'T0', mech: 'vault redeem, adapter liquidity', wait: 'instant while adapters liquid', chip: 'typical', note: 'typical figure' } },
  { proto: 'fluid', venue: 'Lend GHO [GHO]', sym: 'fGHO', val: 2890100, apy: 7.32, src: 'vaults.fyi', mtd: 4620, risk: [7.5, 11.8, 0.04, 'B', 1], exit: { w: 'T0', partial: true, mech: 'redeem the fToken against Liquidity Layer free liquidity', wait: 'instant up to $119k (0.04× the position)', chip: 'live', note: 'on-chain free liquidity · 15:34 UTC' } },
  { proto: 'sky', venue: 'Savings USDS [sUSDS]', sym: 'sUSDS', val: 2450000, apy: 4.5, src: 'DeFiLlama', mtd: 2410, risk: [0.1, 1.2, 50, 'A', 0], exit: { w: 'T0', mech: 'redeem sUSDS for USDS, then the peg module to USDC', wait: 'instant · no queue', chip: 'typical', note: 'savings contract' } },
  { proto: '(wallet)', venue: 'idle in Safe [USDC]', sym: 'USDC', val: 443000, apy: 0, src: 'Safe', mtd: 0, idle: true, exit: { w: 'T0', mech: 'already cash in the Safe', wait: 'instant', chip: 'live', note: 'Safe balance · 16:19 UTC' } },
  { proto: 'horizon', venue: 'RLUSD', apy: 5.42, src: 'vaults.fyi' },
  { proto: 'aave_v3', venue: 'USDC', apy: 4.86, src: 'vaults.fyi' },
  { proto: 'spark', venue: 'USDC [spUSDC]', apy: 4.71, src: 'vaults.fyi' },
  { proto: 'compound_v3', venue: 'USDC [cUSDCv3]', apy: 4.12, src: 'vaults.fyi' },
  { proto: 'aave_v3', venue: 'USDT', apy: 4.05, src: 'vaults.fyi' },
  { proto: 'ethena', venue: 'sUSDe', apy: null, src: 'n/a', closed: true },
];
const ETH = [
  { proto: 'stakewise_v3', venue: 'Genesis Vault - ETH [ETH]', note: 'net of 0.04 osETH minted', eth: 4300.0, apy: 3.32, src: 'vaults.fyi', mtd: 4990, risk: [1.6, 0.8, 1.2, 'A', 0], exit: { w: 'T1', mech: 'StakeWise exit queue: unstake, wait for validators, claim', wait: 'about 2 days (exit queue)', chip: 'live', note: 'exit queue · 16:19 UTC' } },
  { proto: 'ether_fi', venue: 'weETH [weETH]', eth: 3400.0, apy: 3.73, src: 'vaults.fyi', rebate: true, mtd: 4062, risk: [0.1, 1.9, 0.6, 'A', 0], exit: { w: 'T1', mech: 'ether.fi withdrawal request, finalised by the oracle; or sell weETH on a DEX', wait: 'about 4 days (queue)', chip: 'live', note: 'withdrawal queue · 16:19 UTC' } },
  { proto: 'morphoVaults', venue: 'Gauntlet WETH Prime [gtWETH]', eth: 2950.0, apy: 3.28, src: 'vaults.fyi', mtd: 2770, canExit: true, risk: [4.6, 5.5, 1.8, 'A', 0], exit: { w: 'T0', mech: 'vault redeem, adapter liquidity', wait: 'instant while adapters liquid', chip: 'typical', note: 'typical figure' } },
  { proto: 'lido', venue: 'wstETH [wstETH]', eth: 0.1524, apy: 3.37, src: 'vaults.fyi', mtd: 0, risk: [0, 0.4, 99, 'A', 0], exit: { w: 'T0', mech: 'sell on a DEX; Lido withdrawal queue for size', wait: 'instant at DEX depth', chip: 'typical', note: 'typical figure' } },
  { proto: 'lido', venue: 'ETH [stETH]', apy: 3.37, src: 'vaults.fyi', closed: true },
  { proto: 'rocket_pool', venue: 'rETH', apy: 2.63, src: 'vaults.fyi' },
  { proto: 'origin', venue: 'OETH', apy: 2.53, src: 'vaults.fyi' },
  { proto: 'aave_v3', venue: 'osETH', apy: 2.43, src: 'vaults.fyi' },
  { proto: 'aave_v3', venue: 'WETH', apy: 2.25, src: 'vaults.fyi' },
  { proto: 'stader', venue: 'ETHx', apy: 2.08, src: 'DeFiLlama' },
  { proto: 'spark', venue: 'WETH [spWETH]', apy: 1.41, src: 'vaults.fyi' },
  { proto: 'ankr', venue: 'ankrETH', apy: 0.49, src: 'vaults.fyi' },
  { proto: 'spark', venue: 'wstETH [spwstETH]', apy: null, src: 'n/a', closed: true },
];
ETH.forEach((p) => { if (p.eth) p.val = p.eth * ETH_PX; });
const REWARDS = [
  { proto: 'merkl', venue: 'claimable GHO (merkl)', tok: 'GHO', amt: 4010.1, val: 4009 },
  { proto: 'merkl', venue: 'claimable USDC (merkl)', tok: 'USDC', amt: 739.6, val: 740 },
  { proto: 'merkl', venue: 'claimable USD3 (merkl)', tok: 'USD3', amt: 217.8, val: 260 },
  { proto: '(wallet)', venue: 'idle in Safe [COMP]', tok: 'COMP', amt: 8.38, val: 94, idle: true },
  { proto: 'uniswap', venue: 'claimable fees, WETH (LP position)', tok: 'WETH', amt: 0.0009, val: 1 },
];
const held = (xs) => xs.filter((p) => p.val);
const sum = (xs) => xs.reduce((a, p) => a + (p.val || 0), 0);
const STABLES = sum(USD), ETHV = sum(ETH), REW = sum(REWARDS), NAV = STABLES + ETHV + REW;
const blended = (xs) => { const h = held(xs); return h.reduce((a, p) => a + p.val * p.apy, 0) / sum(h); };
const FLOOR = 30000000, TARGET = 65, BAND = 5, CAP = 30, VENUE_CEIL = 20;
const BENCH_USD = 4.30, BENCH_ETH = 2.59;
const byProto = {};
[...USD, ...ETH].forEach((p) => { if (p.val && p.proto !== '(wallet)') byProto[p.proto] = (byProto[p.proto] || 0) + p.val; });
const ALL = () => [...held(USD), ...held(ETH)];
const T0 = () => sum(ALL().filter((p) => p.exit.w === 'T0'));
const T0STABLE = () => sum(held(USD).filter((p) => p.exit.w === 'T0' && !p.exit.partial)) + 119000;
/* the queued transaction (nonce 1025) and what it does to the protocol cap */
const Q_AMT = 443000, Q_AFTER = ((byProto.morphoVaults + Q_AMT) / NAV) * 100, Q_OVER = Q_AFTER > CAP;
const Q_ROOM = Math.max(0, Math.floor(((CAP / 100) * NAV - byProto.morphoVaults) / 1000) * 1000);
const Q_EXCESS = byProto.morphoVaults + Q_AMT - (CAP / 100) * NAV;

/* ---------------- shell ---------------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 3800); }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-toast]'); if (b) toast(b.dataset.toast); });
let view = 'holdings';
function setView(v, scrollTo) {
  view = v;
  $$('.views [data-v]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
  $$('.clients [data-fund]').forEach((b) => b.setAttribute('aria-pressed', String(v === 'house' ? b.dataset.fund === 'house' : b.dataset.fund === 'A')));
  $$('.view').forEach((s) => (s.hidden = s.dataset.view !== v));
  $('#navHead').textContent = { holdings: 'Holdings', execution: 'Execution', house: 'Firm-wide' }[v];
  buildNav();
  if (scrollTo) { const el = document.getElementById(scrollTo); if (el) el.scrollIntoView(); } else window.scrollTo(0, 0);
}
$$('.views [data-v]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.v)));
$$('.clients [data-fund]').forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.fund === 'house') return setView('house');
  if (b.dataset.fund !== 'A') return toast('This mockup carries one sample fund in detail. Firm-wide adds all four together.');
  setView(view === 'house' ? 'holdings' : view);
}));
function buildNav() {
  const secs = $$(`.view[data-view="${view}"] > section[data-nav]`);
  $('#navlist').innerHTML = secs.map((s) => `<a href="#${s.id}" data-id="${s.id}"><span class="rag ${s.dataset.rag || 'g'}"></span>${esc(s.dataset.nav)}<small>${esc(s.dataset.sub || '')}</small></a>`).join('');
}
const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) $$('#navlist a').forEach((a) => a.classList.toggle('on', a.dataset.id === e.target.id)); }), { rootMargin: '-25% 0px -65% 0px' });
$$('section[data-nav]').forEach((s) => spy.observe(s));

/* ---------------- firm-wide ---------------- */
const FUNDS = ['A', 'B', 'C', 'D'];
const FCOL = ['--c2', '--c7', '--c3', '--c4'];
const FUND_NAV = [NAV, 52.4e6, 31.8e6, 18.9e6];
const usdcA = sum(held(USD).filter((p) => /USDC/.test(p.venue)));
const HOUSE_PROTO = [
  ['morphoVaults', [byProto.morphoVaults, 9.2e6, 4.1e6, 2.6e6], 'mixed'],
  ['fluid', [byProto.fluid, 3.1e6, 2.2e6, 0.9e6], 'USD'],
  ['aave_v3', [0, 7.8e6, 3.9e6, 2.4e6], 'mixed'],
  ['lido', [byProto.lido || 0, 6.1e6, 4.8e6, 1.7e6], 'ETH'],
  ['stakewise_v3', [byProto.stakewise_v3, 2.2e6, 1.4e6, 0], 'ETH'],
  ['ether_fi', [byProto.ether_fi, 4.2e6, 0.9e6, 1.1e6], 'ETH'],
  ['maple', [byProto.maple, 1.8e6, 0, 0.8e6], 'USD'],
  ['sky', [byProto.sky, 3.6e6, 2.4e6, 1.9e6], 'USD'],
  ['(idle)', [443000, 0.4e6, 2.0e6, 1.0e6], 'mixed'],
];
const HOUSE_ASSET = [
  ['USDC', [usdcA, 12.1e6, 7.3e6, 4.6e6], 'USD'],
  ['GHO', [2890100, 0, 0.6e6, 0], 'USD'],
  ['USDS / sUSDS', [2450000, 3.6e6, 2.4e6, 1.9e6], 'USD'],
  ['USDT', [0, 2.9e6, 1.1e6, 0.7e6], 'USD'],
  ['ETH and LSTs', [ETHV, 18.6e6, 10.2e6, 4.2e6], 'ETH'],
];
const HOUSE_ISSUER = [
  ['Circle (USDC)', [usdcA, 12.1e6, 7.3e6, 4.6e6], 'USD'],
  ['Sky (USDS)', [2450000, 3.6e6, 2.4e6, 1.9e6], 'USD'],
  ['Lido (stETH)', [byProto.lido || 0, 6.1e6, 4.8e6, 1.7e6], 'ETH'],
  ['ether.fi (eETH)', [byProto.ether_fi, 4.2e6, 0.9e6, 1.1e6], 'ETH'],
  ['Morpho vault curators', [byProto.morphoVaults, 9.2e6, 4.1e6, 2.6e6], 'mixed'],
  ['Oracle price feeds (lending)', [byProto.fluid + byProto.morphoVaults, 20.1e6, 10.2e6, 5.9e6], 'mixed'],
];
const houseOpen = new Set();
function houseTable(el, rows, label) {
  const H = FUND_NAV.reduce((a, b) => a + b, 0);
  let h = `<thead><tr>${th(label)}${th('House', 'Sum across the four funds.', 'r')}${th('% house', 'Share of everything managed.', 'r')}${th('ETH', 'ETH-denominated amount, where relevant.', 'r')}${th('By fund', 'Each fund\'s share of the row.')}</tr></thead><tbody>`;
  rows.forEach(([name, by, grp]) => {
    const t = by.reduce((x, y) => x + y, 0), key = label + name, open = houseOpen.has(key);
    h += `<tr class="grp" data-k="${esc(key)}" style="cursor:pointer"><td><span style="color:var(--accent)">${open ? '▾' : '▸'}</span> <b>${esc(name)}</b></td><td class="r num">${usdM(t)}</td><td class="r num">${pct((t / H) * 100)}</td><td class="r num">${grp === 'ETH' ? Math.round(t / ETH_PX).toLocaleString('en-US') : '–'}</td><td><div style="display:flex;height:9px;border-radius:5px;overflow:hidden;min-width:160px;background:var(--surface-2)">${by.map((v, i) => `<span title="Fund ${FUNDS[i]} ${usdM(v)}" style="width:${(v / t) * 100}%;background:var(${FCOL[i]})"></span>`).join('')}</div></td></tr>`;
    if (open) by.forEach((v, i) => { if (v) h += `<tr class="dim"><td style="padding-left:28px">Fund ${FUNDS[i]}</td><td class="r num">${usdM(v)}</td><td class="r num">${pct((v / FUND_NAV[i]) * 100)} <span class="tag">of the fund</span></td><td></td><td></td></tr>`; });
  });
  el.innerHTML = h + '</tbody>';
  $$('tr.grp', el).forEach((r) => r.addEventListener('click', () => { const k = r.dataset.k; houseOpen.has(k) ? houseOpen.delete(k) : houseOpen.add(k); renderHouse(); }));
}
function renderHouse() {
  const H = FUND_NAV.reduce((a, b) => a + b, 0);
  const tot = (r) => r[1].reduce((x, y) => x + y, 0);
  const top = HOUSE_PROTO.filter((r) => r[0] !== '(idle)').sort((a, b) => tot(b) - tot(a))[0];
  $('#houseCards').innerHTML = card('Managed, all funds', usdM(H), `4 mandates · ${FUND_NAV.map((v, i) => `${FUNDS[i]} ${usdM(v)}`).join(' · ')}`) +
    card('Largest protocol', esc(top[0]), `${usdM(tot(top))} · ${pct((tot(top) / H) * 100)} of the house`, 'kri w') +
    card('Largest issuer', 'Circle (USDC)', `${usdM(tot(HOUSE_ISSUER[0]))} across four funds`, 'kri g') +
    card('Funds near a limit', '2<span class="u">of 4</span>', 'Fund A protocol cap · Fund C floor buffer', 'kri w');
  houseTable($('#houseProto'), HOUSE_PROTO, 'Protocol'); houseTable($('#houseAsset'), HOUSE_ASSET, 'Asset'); houseTable($('#houseIssuer'), HOUSE_ISSUER, 'Dependency');
}
$('#houseAll').addEventListener('click', () => { [['Protocol', HOUSE_PROTO], ['Asset', HOUSE_ASSET], ['Dependency', HOUSE_ISSUER]].forEach(([l, rs]) => rs.forEach((r) => houseOpen.add(l + r[0]))); renderHouse(); });
$('#houseNone').addEventListener('click', () => { houseOpen.clear(); renderHouse(); });

/* ---------------- overview ---------------- */
function renderHero() {
  const mtdYield = [...USD, ...ETH].reduce((a, p) => a + (p.mtd || 0), 0);
  const sUsd = blended(USD), sEth = blended(ETH);
  const deployedUsd = sum(USD.filter((p) => !p.idle)), stShare = (STABLES / NAV) * 100;
  const idle = sum(USD.filter((p) => p.idle)) + REW;
  const lim = limitRows(), near = lim.filter((r) => r.status === 'w').length, inb = lim.filter((r) => r.status !== 'b').length;
  $('#heroTitle').textContent = 'Earning 0.10% month to date, 2.5 bps over the benchmark';
  $('#hero').innerHTML = `
  <div class="hero-top">
    <div class="hero-big"><div class="v">0.10%</div><div class="l">month-to-date return, time-weighted</div>
      <span class="pill ok">+2.5 bps vs benchmark</span>
      <div class="d">+${usd(mtdYield)} of yield · 4.64% annualised · benchmark 0.075% for the period · 0.09% net of fees</div></div>
    <div class="hero-kpis">
      <div class="kpi"><div class="t">Net asset value</div><div class="v">${usdM(NAV)}</div><div class="d">${Math.round(100 - stShare)}% ETH · ${Math.round(stShare)}% stablecoins · target ${TARGET} / ${100 - TARGET}</div></div>
      <div class="kpi"><div class="t">Stablecoin yield, blended</div><div class="v">${pct(sUsd, 2)}</div><span class="pill ok">+${Math.round((sUsd - BENCH_USD) * 100)} bps</span><div class="d" style="margin-top:6px">vs ${pct(BENCH_USD, 2)} benchmark · ${usdM(deployedUsd)} deployed</div></div>
      <div class="kpi"><div class="t">ETH yield, blended</div><div class="v">${pct(sEth, 2)}</div><span class="pill ok">+${Math.round((sEth - BENCH_ETH) * 100)} bps</span><div class="d" style="margin-top:6px">vs ${pct(BENCH_ETH, 2)} benchmark · ${usdM(ETHV)} deployed</div></div>
      <div class="kpi"><div class="t">Not earning</div><div class="v">${usdM(idle)}</div><div class="d">${usdM(idle - REW)} idle · ${usdM(REW)} rewards to claim</div></div>
    </div>
  </div>
  <div class="alloc"><div class="st" style="width:${stShare}%"></div><div class="floor" style="left:${(FLOOR / NAV) * 100}%"><span>floor ${usdM(FLOOR)}</span></div></div>
  <div class="legend"><span><i style="background:var(--text)"></i>stablecoins ${usdM(STABLES)}</span><span><i style="background:color-mix(in srgb,var(--accent) 22%,var(--surface-2))"></i>ETH ${usdM(ETHV)}</span></div>
  <div class="status"><span><span class="dot"></span>Stable floor ${usdM(FLOOR)} met</span><span><span class="dot"></span>${inb} of ${lim.length} limits in bounds</span><span><span class="dot w"></span>${near} near a limit</span><span><span class="dot w"></span>1 queued transaction fails review <a class="lnk" href="#safeSection" data-goto="execution">see why</a></span><span><span class="dot m"></span>${usdM(REW)} of rewards claimable <a class="lnk" href="#rewardsSection" data-goto="execution">claim</a></span></div>`;
}
document.addEventListener('click', (e) => { const a = e.target.closest('[data-goto]'); if (a) { e.preventDefault(); setView(a.dataset.goto, a.getAttribute('href').slice(1)); } });

/* ---------------- live and stored ---------------- */
function renderLive() {
  const liveNav = NAV * 1.0012;
  $('#liveCards').innerHTML = card('Live NAV', usdM(liveNav), 'under an hour old · 16:19 UTC') +
    card('vs stored snapshot', '+0.12%', '<span class="pill ok">in line</span> · re-run above 2%', 'kri g') +
    card('Idle at 0%', usdM(443000), '443,000.00 USDC · 8.38 COMP', 'kri w') +
    card('In-flight', '$0', 'no withdrawal queued') +
    card('On-chain reads', '41<span class="u">/ 41</span>', '<span class="pill ok">agree</span> · block 24,183,442, two nodes', 'kri g');
  const rows = [...held(USD), ...held(ETH)].sort((a, b) => b.val - a.val);
  const drift = (i) => [0.0021, -0.0004, 0.0012, 0.0009, 0.0035, 0.0003, 0, 0.0011, 0.0018, 0.0007, 0.0002][i % 11];
  $('#liveTable').innerHTML = `<thead><tr>${th('Protocol')}${th('Group')}${th('Positions')}${th('Live', 'Re-marked this hour.', 'r')}${th('Stored', 'From the last full run.', 'r')}${th('Δ', 'Flagged above 2%.', 'r')}</tr></thead><tbody>` +
    rows.map((p, i) => `<tr class="${p.idle ? 'idle' : ''}"><td class="k">${esc(p.proto)}</td><td>${p.eth ? 'ETH' : 'USD'}</td><td class="muted">${esc(p.venue)}</td><td class="r num">${usd(p.val * (1 + drift(i)))}</td><td class="r num muted">${usd(p.val)}</td><td class="r num muted">${drift(i) >= 0 ? '+' : ''}${(drift(i) * 100).toFixed(2)}%</td></tr>`).join('') + '</tbody>';
}
function renderNav() {
  const priced = ALL().filter((p) => !p.idle);
  $('#navCards').innerHTML = card('NAV (book)', usdM(NAV), `provider ${usdM(NAV * 1.0004)} · <span class="muted">+0.04%</span>`) +
    card('Stables / volatile', `${((STABLES / NAV) * 100).toFixed(1)}<span class="u">/ ${((ETHV / NAV) * 100).toFixed(1)}%</span>`, 'by market value') +
    card('Blended APY (priced)', pct(blended(priced), 2), `${priced.length} positions priced`) +
    card('Idle at 0%', usdM(443094), 'deployable') +
    card('In-flight', '$0', 'withdrawal queues') +
    card('Unpriced by any feed', '$0', 'never counted at 0%: shown here when it happens') +
    card('Reconciliation', '0.04%', '<span class="pill ok">ties</span> · Safe = Etherscan 14/14 tokens', 'kri g');
  $('#reconBox').innerHTML = `<b>Bridge.</b> Portfolio API positions ${usd(NAV - 443094)} + in-flight $0 + idle ${usd(443094)} = ${usd(NAV)}. Chain read ${usd(NAV * 0.9996)}; difference 0.04%, tolerance 1%.<div style="margin-top:8px"><b>Independent read (second portfolio API, live prices).</b> ${usd(NAV * 1.0021)} across 8 protocols, +0.21% against the book. <span class="pill ok">every protocol the book holds, the second source sees, within 8%</span></div>`;
}

/* ---------------- performance ---------------- */
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const P0 = Date.UTC(2026, 3, 1), PDAYS = Math.round((Date.UTC(2026, 11, 8) - P0) / 864e5) + 1;
const PERF = (() => {
  const r = rng(101); const rows = []; let b = 100, m = 100, nav = 41.2e6;
  for (let d = 0; d < PDAYS; d++) {
    const base = 4.55 + 0.35 * Math.sin(d / 40) - d * 0.0012;
    const bm = base + (r() - 0.5) * 0.25;
    let bk = bm + 0.32 + (r() - 0.5) * 0.5;
    if (d === 141) bk = -2.2 * 365 / 100;
    b *= 1 + bk / 36500; m *= 1 + bm / 36500; nav = nav * (1 + bk / 36500) + (d === 90 ? 3.2e6 : 0);
    rows.push({ d, book: b, bench: m, rb: bk, rm: bm, nav });
  }
  return rows;
})();
function stats(from) {
  const xs = PERF.filter((x) => x.d >= from); const n = xs.length;
  const first = from > 0 ? PERF[from - 1] : { book: 100, bench: 100 };
  const last = xs[n - 1];
  const y = (last.book / first.book - 1) * 100, bm = (last.bench / first.bench - 1) * 100;
  const diffs = xs.map((x) => (x.rb - x.rm) / 365), md = diffs.reduce((a, v) => a + v, 0) / n;
  const te = Math.sqrt(diffs.reduce((a, v) => a + (v - md) ** 2, 0) / n) * Math.sqrt(365);
  const rets = xs.map((x) => x.rb / 365), mr = rets.reduce((a, v) => a + v, 0) / n;
  const vol = Math.sqrt(rets.reduce((a, v) => a + (v - mr) ** 2, 0) / n) * Math.sqrt(365);
  let peak = 0, dd = 0; xs.forEach((x) => { peak = Math.max(peak, x.book); dd = Math.min(dd, (x.book / peak - 1) * 100); });
  const ann = (y / n) * 365, annB = (bm / n) * 365;
  return { y, bm, ex: (y - bm) * 100, te, ir: (ann - annB) / te, vol, dd, sharpe: (ann - 3.9) / vol };
}
function renderPerf() {
  const mtd = stats(PDAYS - 8), qtd = stats(Math.round((Date.UTC(2026, 9, 1) - P0) / 864e5)), itd = stats(0);
  const net = qtd.ex - 12.5;
  $('#perfCards').innerHTML = card('Book yield, quarter to date', pct(qtd.y, 2), 'for the period, not annualised') +
    card('Benchmark, quarter to date', pct(qtd.bm, 2), 'stablecoin and ETH legs at the policy weights') +
    card('Excess, gross', `+${qtd.ex.toFixed(1)}<span class="u">bps</span>`, 'venue selection, before fees', 'kri g') +
    card('Excess, net of fee', `${net >= 0 ? '+' : ''}${net.toFixed(1)}<span class="u">bps</span>`, '0.50% a year management fee, pro rata', net >= 0 ? 'kri g' : 'kri w') +
    card('Information ratio', itd.ir.toFixed(2), 'since inception, excess per unit of tracking error');
  const row = (l, s) => `<tr><td>${l}</td><td class="r num">${pct(s.y, 2)}</td><td class="r num">${pct(s.bm, 2)}</td><td class="r num ${s.ex >= 0 ? 'pos' : 'neg'}">${s.ex >= 0 ? '+' : ''}${s.ex.toFixed(1)} bps</td><td class="r num">${pct(s.te, 2)}</td><td class="r num">${s.ir.toFixed(2)}</td><td class="r num">${pct(s.vol, 2)}</td><td class="r num">${pct(s.dd, 3)}</td><td class="r num">${s.sharpe.toFixed(1)}</td></tr>`;
  $('#perfStats').innerHTML = `<thead><tr>${th('Period')}${th('Yield', 'For the period.', 'r')}${th('Benchmark', '', 'r')}${th('Excess', 'Gross.', 'r')}${th('Tracking error', 'Annualised standard deviation of daily excess.', 'r')}${th('Info ratio', 'Annualised excess ÷ tracking error.', 'r')}${th('Volatility', 'Annualised, of daily book return.', 'r')}${th('Max drawdown', 'Largest fall of the yield index from a peak.', 'r')}${th('Sharpe', 'Against a 3.9% T-bill rate.', 'r')}</tr></thead><tbody>${row('Month to date', mtd)}${row('Quarter to date', qtd)}${row('Since inception (1 Apr)', itd)}</tbody>`;
  $('#perfAttr').innerHTML = `<thead><tr><th rowspan="2">Period · sleeve</th><th colspan="3" class="grp">Return · %</th><th colspan="2" class="grp">Why it differs · bps of NAV</th><th class="grp">Income</th><th colspan="3" class="grp">Weight and size</th></tr>
    <tr>${th('Ours', '', 'r')}${th('Benchmark', '', 'r')}${th('Excess', '', 'r')}${th('Selection', 'The fund\'s venues against the benchmark venues, at its weights.', 'r')}${th('Idle drag', 'Cash at 0% while the benchmark is fully invested.', 'r')}${th('Yield $', 'Dollars earned in the period.', 'r')}${th('Ours', 'Share of the book.', 'r')}${th('Policy', 'Weight in the benchmark.', 'r')}${th('Avg deployed', '', 'r')}</tr></thead><tbody>
    <tr><td>QTD · stablecoins</td><td class="r num">1.42</td><td class="r num">1.11</td><td class="r num pos">+31.0</td><td class="r num pos">+21.6</td><td class="r num neg">−1.1</td><td class="r num">${usd(412300)}</td><td class="r num">65.4%</td><td class="r num">65.0%</td><td class="r num">${usdM(29.7e6)}</td></tr>
    <tr><td>QTD · ETH (in ETH)</td><td class="r num">0.71</td><td class="r num">0.62</td><td class="r num pos">+9.0</td><td class="r num pos">+3.2</td><td class="r num">0.0</td><td class="r num">${usd(114800)}</td><td class="r num">34.6%</td><td class="r num">35.0%</td><td class="r num">${usdM(16.0e6)}</td></tr>
    <tr class="tot"><td>QTD · book</td><td class="r num">${qtd.y.toFixed(2)}</td><td class="r num">${qtd.bm.toFixed(2)}</td><td class="r num pos">+${qtd.ex.toFixed(1)}</td><td class="r num pos">+24.8</td><td class="r num neg">−1.1</td><td class="r num">${usd(527100)}</td><td class="r num">100%</td><td class="r num">100%</td><td class="r num">${usdM(45.7e6)}</td></tr></tbody>`;
  $('#weeklyText').value = `Fund A · week to 8 Dec 2026\n\nNAV ${usdM(NAV)} (${Math.round((STABLES / NAV) * 100)}% stablecoins, ${Math.round((ETHV / NAV) * 100)}% ETH), stablecoin floor ${usdM(FLOOR)} met.\nQuarter to date the book yielded ${pct(qtd.y, 2)} against ${pct(qtd.bm, 2)} for the benchmark: +${qtd.ex.toFixed(1)} bps gross, ${net >= 0 ? '+' : ''}${net.toFixed(1)} bps net of fee.\nStablecoins ${pct(blended(USD), 2)} blended vs ${pct(BENCH_USD, 2)}; ETH ${pct(blended(ETH), 2)} vs ${pct(BENCH_ETH, 2)}.\nIdle: ${usdM(443000)} USDC. The queued Morpho deposit (nonce 1025) fails review: it would take morphoVaults to ${pct(Q_AFTER)} of NAV, over the ${CAP}% cap; it is to be resized to ${usdM(Q_ROOM)} with the rest sent to Maple.\nLimits: every limit in bounds today; morphoVaults (${pct((byProto.morphoVaults / NAV) * 100)}) and fluid (${pct((byProto.fluid / NAV) * 100)}) are near the ${CAP}% protocol cap.`;
  drawPerfChart();
}
$('#weeklyCopy').addEventListener('click', () => { navigator.clipboard?.writeText($('#weeklyText').value); toast('Copied the weekly summary.'); });
function drawPerfChart() {
  const el = $('#perfChart'), W = 720, H = 300, L = 44, R = 10, T = 14, B = 26;
  const vals = PERF.flatMap((x) => [x.book, x.bench]), lo = Math.floor(Math.min(...vals)), hi = Math.ceil(Math.max(...vals) * 10) / 10;
  const X = (d) => L + (d / (PDAYS - 1)) * (W - L - R), Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const line = (k) => PERF.map((x, i) => (i ? 'L' : 'M') + X(x.d).toFixed(1) + ' ' + Y(x[k]).toFixed(1)).join('');
  let g = '';
  for (let v = lo; v <= hi + 1e-9; v += 1) g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 4}" font-size="10" text-anchor="end">${v}</text>`;
  [0, 61, 122, 183, PDAYS - 1].forEach((d) => (g += `<text x="${X(d)}" y="${H - 6}" font-size="10" text-anchor="${d ? (d === PDAYS - 1 ? 'end' : 'middle') : 'start'}">${new Date(P0 + d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })}</text>`));
  g += `<path d="${line('bench')}" fill="none" style="stroke:var(--muted)" stroke-width="1.6" stroke-dasharray="4 3"/><path d="${line('book')}" fill="none" style="stroke:var(--accent)" stroke-width="2.4"/>`;
  const last = PERF[PDAYS - 1];
  g += `<text x="${X(PDAYS - 1) - 4}" y="${Y(last.book) - 8}" font-size="10.5" text-anchor="end" style="fill:var(--accent)">book ${last.book.toFixed(2)}</text><text x="${X(PDAYS - 1) - 4}" y="${Y(last.bench) + 16}" font-size="10.5" text-anchor="end">benchmark ${last.bench.toFixed(2)}</text>`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Yield index of the book against the benchmark">${g}<line class="hl" x1="0" x2="0" y1="${T}" y2="${H - B}" style="stroke:var(--text);opacity:0" /><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="transparent"/></svg><div class="tip"></div>`;
  const svg = $('svg', el), tip = $('.tip', el), hl = $('.hl', el);
  svg.addEventListener('mousemove', (e) => {
    const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W;
    const d = Math.max(0, Math.min(PDAYS - 1, Math.round(((x - L) / (W - L - R)) * (PDAYS - 1)))), p = PERF[d];
    hl.setAttribute('x1', X(d)); hl.setAttribute('x2', X(d)); hl.style.opacity = '.3';
    tip.innerHTML = `${new Date(P0 + d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })}<br>book ${p.book.toFixed(3)} · benchmark ${p.bench.toFixed(3)}<br>NAV ${usdM(p.nav)}`;
    tip.style.display = 'block'; tip.style.left = Math.min(Math.max((X(d) / W) * r.width, 100), r.width - 100) + 'px'; tip.style.top = (e.clientY - r.top) + 'px';
  });
  svg.addEventListener('mouseleave', () => { tip.style.display = 'none'; hl.style.opacity = '0'; });
}

/* ---------------- yield vs benchmark per position ---------------- */
const DAYS = 90, D0 = Date.UTC(2026, 8, 10);
const dayLabel = (d) => new Date(D0 + d * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
function path(knots, seed, noise = 0.012, from = 0, to = DAYS - 1) {
  const r = rng(seed); let drift = 0;
  return Array.from({ length: DAYS }, (_, d) => {
    if (d < from || d > to) return null;
    let i = 0; while (i < knots.length - 2 && knots[i + 1][0] <= d) i++;
    const [d0, v0] = knots[i], [d1, v1] = knots[i + 1];
    const base = d1 === d0 ? v1 : v0 + (v1 - v0) * Math.max(0, Math.min(1, (d - d0) / (d1 - d0)));
    drift = drift * 0.8 + (r() - 0.5) * noise; return +(base + drift).toFixed(3);
  });
}
function blendS(lines, weights) { return Array.from({ length: DAYS }, (_, d) => { let a = 0, w = 0; lines.forEach((l, i) => { if (l[d] != null) { a += l[d] * weights[i]; w += weights[i]; } }); return w ? +(a / w).toFixed(3) : null; }); }
function sleeveLines(kind) {
  const net = (s) => s.map((v) => (v == null ? null : +(v - 0.5).toFixed(3)));
  if (kind === 'eth') {
    const bench = path([[0, 2.27], [53, 2.29], [55, 2.66], [76, 2.79], [78, 2.4], [84, 2.42], [89, 2.59]], 3, 0.006);
    const gen = path([[0, 2.38], [50, 2.47], [56, 2.55], [75, 2.46], [80, 2.36], [89, 2.62]], 11);
    const we = path([[0, 2.35], [53, 2.36], [56, 2.55], [75, 2.68], [80, 2.52], [89, 2.70]], 7);
    const mo = path([[0, 2.30], [20, 2.44], [40, 2.34], [46, 2.20], [53, 2.21], [55, 2.65], [66, 2.60]], 19, 0.02, 0, 66);
    const ws = path([[0, 2.26], [40, 2.28]], 23, 0.008, 0, 40);
    const gross = blendS([gen, we, mo], [ETH[0].val, ETH[1].val, ETH[2].val]);
    return [
      { n: 'Benchmark', tag: 'benchmark', src: 'vaults.fyi', c: '--c1', dash: '2 3', w: 2, s: bench, bench: true },
      { n: 'Blended book, gross', tag: 'blended gross', c: '--c2', w: 3, s: gross },
      { n: 'Blended book, net of fee', tag: 'blended net', c: '--c8', dash: '6 4', w: 2, s: net(gross) },
      { n: 'Genesis Vault StakeWise', tag: 'position', src: 'vaults.fyi', c: '--c3', w: 1.5, s: gen },
      { n: 'weETH ether.fi', tag: 'position', src: 'vaults.fyi', c: '--c7', w: 1.5, s: we },
      { n: 'Gauntlet WETH Prime Morpho', tag: 'position', src: 'vaults.fyi', c: '--c4', w: 1.5, s: mo },
      { n: 'wstETH Lido', tag: 'position', src: 'vaults.fyi', c: '--c6', w: 1.5, s: ws },
    ];
  }
  const bench = path([[0, 5.05], [30, 4.85], [60, 4.55], [89, 4.30]], 31, 0.01);
  const fl = path([[0, 6.9], [30, 6.4], [60, 6.7], [89, 6.42]], 37, 0.05);
  const st = path([[0, 6.2], [45, 5.7], [89, 5.91]], 41, 0.03);
  const sy = path([[0, 6.9], [50, 6.6], [89, 6.74]], 43, 0.02);
  const gt = path([[0, 4.6], [45, 4.2], [89, 3.97]], 47, 0.03);
  const gho = path([[0, 8.1], [30, 7.5], [60, 7.9], [89, 7.32]], 53, 0.06);
  const su = path([[0, 4.75], [89, 4.5]], 59, 0.005);
  const gross = blendS([fl, st, sy, gt, gho, su], USD.slice(0, 6).map((p) => p.val));
  return [
    { n: 'Benchmark', tag: 'benchmark', src: 'vaults.fyi', c: '--c1', dash: '2 3', w: 2, s: bench, bench: true },
    { n: 'Blended book, gross', tag: 'blended gross', c: '--c2', w: 3, s: gross },
    { n: 'Blended book, net of fee', tag: 'blended net', c: '--c8', dash: '6 4', w: 2, s: net(gross) },
    { n: 'Lend USDC Fluid', tag: 'position', src: 'vaults.fyi', c: '--c7', w: 1.5, s: fl },
    { n: 'Syrup USDC Maple', tag: 'position', src: 'vaults.fyi', c: '--c3', w: 1.5, s: sy },
    { n: 'Steakhouse USDC Morpho', tag: 'position', src: 'vaults.fyi', c: '--c4', w: 1.5, s: st },
    { n: 'Lend GHO Fluid', tag: 'position', src: 'vaults.fyi', c: '--c5', w: 1.5, s: gho },
    { n: 'Gauntlet USDC Prime Morpho', tag: 'position', src: 'vaults.fyi', c: '--c6', w: 1.5, s: gt },
    { n: 'Savings USDS Sky', tag: 'position', src: 'DeFiLlama', c: '--c8', w: 1.5, s: su },
  ];
}
function renderYl(el, kind) {
  const lines = sleeveLines(kind), bench = lines[0].s;
  const title = kind === 'eth' ? 'ETH: positions against the benchmark' : 'Stablecoins: positions against the benchmark';
  const mandate = kind === 'eth'
    ? 'Mandate benchmark: TVL-weighted Lido stETH 75%, ether.fi weETH 18%, Rocket Pool rETH 4%, Liquid Collective LsETH 2%, StakeWise osETH 1%, base APY on both sides (incentives stripped). Net = gross less a 0.50% management fee a year.'
    : 'Mandate benchmark: TVL-weighted Aave v3 USDC 40%, Sky sUSDS 30%, Compound v3 USDC 15%, Spark USDC 15%, base APY. Net = gross less a 0.50% management fee a year.';
  el.innerHTML = `<h3>${title}</h3><p class="fine" style="margin-bottom:8px">${mandate}</p>
    <div class="chart"><svg viewBox="0 0 1100 320" role="img" aria-label="${esc(title)}"></svg><div class="tip"></div></div>
    <div class="scroll"><table class="tbl"><thead><tr><th></th>${th('Line', 'The benchmark, the book and each position held in the window.')}${th('Days above', 'Days the line beat the benchmark.', 'r')}${th('Days below', 'Days the line trailed it.', 'r')}${th('Latest', '', 'r')}${th('90-day average', '', 'r')}</tr></thead><tbody>
    ${lines.map((l, i) => {
      let up = 0, dn = 0; l.s.forEach((v, d) => { if (v != null && bench[d] != null && !l.bench) (v >= bench[d] ? up++ : dn++); });
      const vs = l.s.filter((v) => v != null), last = [...l.s].reverse().find((v) => v != null), avg = vs.reduce((a, v) => a + v, 0) / vs.length;
      return `<tr><td><input type="checkbox" checked data-i="${i}" aria-label="Show ${esc(l.n)}"></td><td><span class="key" style="border-top:${Math.min(l.w, 3)}px ${l.dash ? (l.dash.startsWith('2') ? 'dotted' : 'dashed') : 'solid'} var(${l.c})"></span>${esc(l.n)} <span class="pill">${l.tag}</span>${l.src ? ` <span class="pill">${l.src}</span>` : ''}</td>
      <td class="r num">${l.bench ? '–' : up}</td><td class="r num">${l.bench ? '–' : dn}</td><td class="r num">${pct(last, 2)}</td><td class="r num">${l.tag.startsWith('blended') ? '<b>' + pct(avg, 2) + '</b>' : pct(avg, 2)}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  const svg = $('svg', el), tip = $('.tip', el), on = lines.map(() => true);
  const all = lines.flatMap((l) => l.s.filter((v) => v != null));
  const lo = Math.floor((Math.min(...all) - 0.1) * 4) / 4, hi = Math.ceil((Math.max(...all) + 0.1) * 4) / 4;
  const X = (d) => 46 + (d / (DAYS - 1)) * 1030, Y = (v) => 16 + (1 - (v - lo) / (hi - lo)) * 270;
  const step = hi - lo > 2 ? 1 : 0.5;
  function draw(hover) {
    let g = '';
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) g += `<line class="grid" x1="46" x2="1076" y1="${Y(v)}" y2="${Y(v)}"/><text x="38" y="${Y(v) + 4}" font-size="11" text-anchor="end">${+v.toFixed(2)}%</text>`;
    [0, 29, 59, 89].forEach((d) => (g += `<text x="${X(d)}" y="306" font-size="11" text-anchor="${d === 89 ? 'end' : d ? 'middle' : 'start'}">${dayLabel(d)}</text>`));
    lines.forEach((l, i) => {
      if (!on[i]) return; let p = '', pen = false;
      l.s.forEach((v, d) => { if (v == null) { pen = false; return; } p += (pen ? 'L' : 'M') + X(d).toFixed(1) + ' ' + Y(v).toFixed(1); pen = true; });
      g += `<path d="${p}" fill="none" style="stroke:var(${l.c})" stroke-width="${l.w}" ${l.dash ? `stroke-dasharray="${l.dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
    });
    if (on[0]) { const v = bench[DAYS - 1]; g += `<text x="${X(DAYS - 1) - 6}" y="${Y(v) - 8}" font-size="11.5" text-anchor="end" style="fill:var(--text)">benchmark ${pct(v, 2)}</text>`; }
    if (hover != null) g += `<line x1="${X(hover)}" x2="${X(hover)}" y1="14" y2="288" style="stroke:var(--text);opacity:.25"/>`;
    g += `<rect x="46" y="10" width="1030" height="282" fill="transparent"/>`;
    svg.innerHTML = g;
  }
  draw();
  svg.addEventListener('mousemove', (e) => {
    const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 1100;
    const d = Math.max(0, Math.min(DAYS - 1, Math.round(((x - 46) / 1030) * (DAYS - 1)))); draw(d);
    tip.innerHTML = `${dayLabel(d)} 2026<br>` + lines.map((l, i) => (on[i] && l.s[d] != null ? `${esc(l.n)}: ${pct(l.s[d], 2)}` : '')).filter(Boolean).join('<br>');
    tip.style.display = 'block'; tip.style.left = Math.min(Math.max(((X(d) / 1100) * r.width), 130), r.width - 130) + 'px'; tip.style.top = (e.clientY - r.top - 10) + 'px';
  });
  svg.addEventListener('mouseleave', () => { tip.style.display = 'none'; draw(); });
  $$('input[type=checkbox]', el).forEach((c) => c.addEventListener('change', () => { on[+c.dataset.i] = c.checked; draw(); }));
}

/* ---------------- income ---------------- */
function renderIncome() {
  const pos = ALL().filter((p) => !p.idle);
  const run = pos.reduce((a, p) => a + p.val * p.apy / 100, 0), mtd = pos.reduce((a, p) => a + (p.mtd || 0), 0);
  const acc = (p) => p.val * p.apy / 100 * 69 / 365;
  $('#incomeCards').innerHTML = card('Run-rate now', usdM(run) + '<span class="u">/yr</span>', `${pct((run / NAV) * 100, 2)} on NAV · book APY × book`) +
    card('Accrued since 1 Oct', signed(pos.reduce((a, p) => a + acc(p), 0)), '1,632 share-rate samples · exact, on chain') +
    card('MTD accrued (ledger)', signed(mtd * 1.006), 'since 1 Dec, from the share rates') +
    card('MTD yield', signed(mtd), 'price moves removed · 1 → 8 Dec');
  $('#incomeTable').innerHTML = `<thead><tr>${th('Protocol')}${th('Venue')}${th('Amount', '', 'r')}${th('Value', '', 'r')}${th('APY (book)', '', 'r')}${th('Accrued', 'Units × change in share rate × price, since tracking started.', 'r')}${th('MTD accrued', '', 'r')}${th('vs benchmark', 'Position APY minus its leg\'s benchmark.', 'r')}</tr></thead><tbody>` +
    pos.sort((a, b) => b.val - a.val).map((p) => { const bm = p.eth ? BENCH_ETH : BENCH_USD, d = Math.round((p.apy - bm) * 100);
      return `<tr><td class="k">${esc(p.proto)}</td><td>${esc(p.venue)}</td><td class="r num">${p.eth ? ethAmt(p.eth) : Math.round(p.val).toLocaleString('en-US') + ' ' + p.sym}</td><td class="r num">${usd(p.val)}</td><td class="r num">${pct(p.apy, 2)}</td><td class="r num pos">${signed(acc(p))}</td><td class="r num pos">${signed(p.mtd)}</td><td class="r num ${d >= 0 ? 'pos' : 'neg'}">${d >= 0 ? '+' : ''}${d} bps</td></tr>`; }).join('') + '</tbody>';
}

/* ---------------- composition ---------------- */
function renderComp() {
  const bars = (rows, total) => rows.map(([n, v, c]) => `<div class="hb"><span>${esc(n)}</span><div class="b"><span style="width:${(v / total) * 100}%;background:var(${c})"></span></div><span class="num r">${usdM(v)}</span><span class="num muted r">${pct((v / total) * 100)}</span></div>`).join('');
  const groups = [['Stablecoins', STABLES, '--c1'], ['ETH', ETHV, '--c2'], ['Rewards', REW, '--c4']];
  const prot = Object.entries(byProto).sort((a, b) => b[1] - a[1]).map(([n, v], i) => [n, v, ['--c2', '--c7', '--c3', '--c4', '--c5', '--c6', '--c8', '--c1'][i % 8]]);
  prot.push(['(idle)', 443094, '--c8']);
  $('#composition').innerHTML = `<div class="panel" style="margin-top:0"><div class="panel-h"><span class="t">By asset group</span><span class="s">${usdM(NAV)}</span></div>${bars(groups, NAV)}</div><div class="panel" style="margin-top:0"><div class="panel-h"><span class="t">By protocol</span><span class="s">${prot.length} exposures</span></div>${bars(prot, NAV)}</div>`;
}

/* ---------------- risk cockpit ---------------- */
function renderCockpit() {
  const t0s = T0STABLE(), shares = Object.values(byProto).map((v) => v / NAV);
  const hhi = Math.round(shares.reduce((a, s) => a + (s * 100) ** 2, 0)), top3 = [...shares].sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0);
  const watl = (sum(ALL().filter((p) => p.exit.w === 'T1')) * 3) / NAV, var1 = ETHV * 1.645 * 0.034;
  const K = (t, v, u, f, rag, tip) => `<div class="card kri ${rag}" title="${esc(tip)}"><div class="t">${t}<span class="pill ${{ g: 'ok', w: 'warn', b: 'bad' }[rag]}">${{ g: 'green', w: 'amber', b: 'red' }[rag]}</span></div><div class="v">${v}<span class="u">${u}</span></div><div class="f">${f}</div></div>`;
  $('#cockpit').innerHTML = [
    K('Floor coverage', (t0s / FLOOR).toFixed(2) + '×', 'instant stables ÷ floor', 'GHO counted only up to its free liquidity', t0s / FLOOR < 1.05 ? 'w' : 'g', 'green ≥ 1.05×, amber ≥ 1.0×, red below'),
    K('Runway', (t0s / 1.2e6).toFixed(1), 'months', 'instant stables ÷ $1.2M monthly spend', 'g', 'green ≥ 12 months'),
    K('Outflow coverage', (T0() / 3.6e6).toFixed(1) + '×', 'T+0 ÷ 30d stressed outflow', 'stressed outflow $3.6M', 'g', 'green ≥ 2×'),
    K('Time to liquidity', watl.toFixed(2), 'days', 'NAV-weighted average exit time', 'g', 'green ≤ 2 days'),
    K('Instant', ((T0() / NAV) * 100).toFixed(0) + '%', 'of NAV same-block', 'the T+0 rung of the ladder', 'g', 'green ≥ 50%'),
    K('Concentration', hhi.toLocaleString('en-US'), 'HHI', `top-3 protocols ${(top3 * 100).toFixed(1)}% of NAV`, hhi > 1800 ? 'w' : 'g', 'green < 1,800, amber < 2,500'),
    K('1-day VaR (95%)', usdM(var1), '', `${((var1 / NAV) * 100).toFixed(1)}% of NAV · ETH sleeve, 3.4% daily vol`, 'g', 'green < 2% of NAV'),
    K('Exit coverage, worst venue', '0.04×', '', 'fluid Lend GHO: free liquidity ÷ the position', 'w', 'amber below 1×: partly liquid'),
    K('Unrated exposure', '0.0%', 'of NAV', 'every venue carries a risk rating', 'g', 'green 0%'),
    K('Early warnings', '1', 'open', 'fluid GHO utilisation above 95% for 6 h', 'w', 'from the monitoring sidecar'),
    K('Monitoring freshness', '1h', 'live parts', 'reference data 2 days old', 'g', 'green under 3 h'),
    K('Controls', Q_OVER ? '1' : '0', 'open', Q_OVER ? 'queued nonce 1025 would breach the protocol cap' : 'every exception acknowledged within 24 h', Q_OVER ? 'b' : 'g', 'from the exceptions register and the Safe queue review'),
  ].join('');
  $('#riskSection').dataset.rag = Q_OVER ? 'b' : 'w';
}

/* ---------------- liquidity ladder ---------------- */
const GROUPS = [
  { w: 'T0', label: 'T+0 · same block', chip: ['GREEN', 'ok'], d: 'Instant redemption or withdrawal, or a queue the venue processes within the hour · also sellable on a DEX at a spread', s: 'instant · free liquidity', stripe: '' },
  { w: 'T1', label: 'T+1 to T+7 · exit queue', chip: ['AMBER', 'warn'], d: 'A protocol exit queue measured in days · the token can still be sold on a DEX at a spread meanwhile', s: 'about 2 to 4 days', stripe: 'w' },
];
const ladderOpen = new Set(['T0']);
function renderLadder() {
  let h = `<thead><tr>${th('Exit window', 'How long until the position is cash in the Safe.')}${th('Venue')}${th('Exit mechanism', 'What an exit does on chain.')}${th('Expected wait', 'Read live from the venue where it can be; otherwise the typical figure, labelled.')}${th('Amount', '', 'r')}${th('Value', '', 'r')}${th('% NAV', '', 'r')}</tr></thead><tbody>`;
  GROUPS.forEach((g) => {
    const rows = ALL().filter((p) => p.exit.w === g.w).sort((a, b) => b.val - a.val), v = sum(rows), open = ladderOpen.has(g.w);
    h += `<tr class="grp${open ? ' open' : ''}" data-g="${g.w}"><td><span class="car">›</span>${g.label} <span class="muted" style="font-size:12px">${rows.length} items</span><br><span class="pill ${g.chip[1]}">${g.chip[0]}</span></td><td colspan="2">${g.d}</td><td class="wait">${g.s}${g.w === 'T0' ? '<div class="meter"><span style="width:72%"></span></div>' : ''}</td><td></td><td class="r num pos">${usdM(v)}</td><td class="r num pos">${pct((v / NAV) * 100)}</td></tr>`;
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
  const status = (u) => (u > 1 ? 'b' : u >= 0.9 ? 'w' : 'g');
  const fu = FLOOR / STABLES;
  rows.push({ name: 'Stablecoin floor (unconditional, senior to the split)', src: 'Investment policy §3.1', cur: usd(STABLES), lim: '≥ ' + usd(FLOOR), u: Math.min(fu, 1), status: STABLES < FLOOR ? 'b' : fu >= 0.97 ? 'w' : 'g', head: usd(STABLES - FLOOR), note: `stables ${usd(STABLES)} vs ${usd(FLOOR)} (buffer ${usd(STABLES - FLOOR)})` });
  const drift = st - TARGET, du = Math.abs(drift) / BAND;
  rows.push({ name: 'Target allocation (stables vs volatile, by market value)', src: 'Investment policy §3.2', cur: pct(st), lim: `${pct(TARGET - BAND)} – ${pct(TARGET + BAND)}`, u: du, status: status(du), head: usd(((BAND - Math.abs(drift)) / 100) * NAV), note: `stables ${pct(st)} · effective target ${pct(TARGET)} · drift ${drift >= 0 ? '+' : ''}${drift.toFixed(1)} pts` });
  Object.entries(byProto).filter(([, v]) => v / NAV > 0.01).sort((a, b) => b[1] - a[1]).forEach(([p, v]) => {
    const s = (v / NAV) * 100, u = s / CAP, ethU = ETH.filter((x) => x.proto === p).reduce((a, x) => a + (x.eth || 0), 0);
    const queued = p === 'morphoVaults' && Q_OVER ? ` · <span class="neg">queued nonce 1025 would take it to ${pct(Q_AFTER)}</span>` : '';
    rows.push({ name: `Single-protocol cap ${CAP}% of NAV: ${p}`, src: 'Desk rule · all mandates', cur: `${pct(s)}<span class="sub">${usd(v)}</span>`, lim: `≤ ${CAP}%<span class="sub">${usd((CAP / 100) * NAV)}</span>`, u, status: status(u), head: usd((CAP / 100) * NAV - v) + (ethU > 1 ? `<span class="sub">${(((CAP / 100) * NAV - v) / ETH_PX).toLocaleString('en-US', { maximumFractionDigits: 1 })} ETH</span>` : ''), note: `${pct(s)} (${usd(v)}) · headroom ${usd((CAP / 100) * NAV - v)}${queued}` });
  });
  rows.push({ name: `Venue ceiling ${VENUE_CEIL}% of a pool: fluid Lend GHO`, src: 'Desk rule · all mandates', cur: '7.5%', lim: `≤ ${VENUE_CEIL}%`, u: 7.5 / VENUE_CEIL, status: 'g', head: usd(4.8e6), note: 'largest share the fund holds of any pool' });
  const lst = ['ether_fi', 'lido', 'stakewise_v3'].reduce((a, p) => a + (byProto[p] || 0), 0), lu = (lst / NAV) * 100 / 30;
  rows.push({ name: 'Liquid staking and restaking ≤ 30% of NAV', src: 'Investment policy §4.3', cur: pct((lst / NAV) * 100), lim: '≤ 30%', u: lu, status: status(lu), head: usd(0.3 * NAV - lst), note: 'weETH, wstETH and StakeWise Genesis together' });
  const idle = sum(USD.filter((p) => p.idle)), iu = (idle / NAV) * 100 / 2;
  rows.push({ name: 'Idle cash ≤ 2% of NAV', src: 'Desk rule', cur: pct((idle / NAV) * 100, 2), lim: '≤ 2%', u: iu, status: status(iu), head: usd(0.02 * NAV - idle), note: `${usd(idle)} idle USDC; a deposit is on the move list` });
  const t0s = (T0() / NAV) * 100, tu = 50 / t0s;
  rows.push({ name: 'Cash within one day ≥ 50% of NAV', src: 'Investment policy §5', cur: pct(t0s), lim: '≥ 50%', u: tu, status: status(tu), head: usd(T0() - 0.5 * NAV), note: 'T+0 rung of the liquidity ladder' });
  return rows;
}
function renderLimits() {
  const rows = limitRows(), word = { g: ['in-bounds', 'ok'], w: ['near', 'warn'], b: ['breach', 'bad'] };
  $('#limits').innerHTML = `<thead><tr><th></th>${th('Limit', 'Each limit as the policy words it.')}${th('Source')}${th('Current', '', 'r')}${th('Limit', '', 'r')}${th('Utilisation', 'Share of the limit used; amber from 90%, red above 100%.')}${th('Headroom', 'Dollars before the limit binds.', 'r')}${th('To rebalance', 'What a trade must move to clear a breach.', 'r')}${th('Note')}</tr></thead><tbody>` +
    rows.map((r) => `<tr><td class="stripe ${r.status}"></td><td class="name">${esc(r.name)}</td><td class="src">${esc(r.src)}</td><td class="r num">${r.cur}</td><td class="r num">${r.lim}</td><td><div class="ubar"><span class="${r.status}" style="width:${Math.min(100, r.u * 100).toFixed(0)}%"></span></div></td><td class="r num">${r.head}</td><td class="r">–</td><td class="note"><span class="pill ${word[r.status][1]}">${word[r.status][0]}</span> ${r.note}</td></tr>`).join('') + '</tbody>';
  $('#limitsSection').dataset.rag = rows.some((r) => r.status === 'b') ? 'b' : rows.some((r) => r.status === 'w') ? 'w' : 'g';
}

/* ---------------- exceptions ---------------- */
const EXC = [
  ...(Q_OVER ? [{ s: 'b', name: `Queued nonce 1025 would breach the ${CAP}% protocol cap`, kind: 'queued tx', det: `Morpho deposit of ${usd(Q_AMT)} takes morphoVaults to ${pct(Q_AFTER)} of NAV, ${usd(Q_EXCESS)} over; room is ${usd(Q_ROOM)}`, first: '8 Dec 2026', last: '8 Dec 2026', ack: null }] : []),
  { s: 'w', name: 'Stablecoin floor buffer under 2%', kind: 'policy', det: `buffer ${usd(STABLES - FLOOR)} on a ${usdM(FLOOR)} floor`, first: '2 Dec 2026', last: '8 Dec 2026', ack: 'Desk lead · 3 Dec · "idle USDC stays in the stable sleeve; no rotation out of stables this month"' },
  { s: 'w', name: 'morphoVaults near the 30% protocol cap', kind: 'internal rule', det: `${pct((byProto.morphoVaults / NAV) * 100)} of NAV; the engine sizes new Morpho deposits to the remaining room`, first: '27 Nov 2026', last: '8 Dec 2026', ack: 'PM · 28 Nov · "accepted, cap enforced by the engine"' },
  { s: 'w', name: 'fluid Lend GHO partly liquid', kind: 'exit', det: 'free liquidity $119k against a $2.89M position (0.04×)', first: '6 Dec 2026', last: '8 Dec 2026', ack: null },
  { s: 'g', name: 'Second portfolio API disagreed on Maple by 9%', kind: 'data', det: 'resolved: syrupUSDC re-priced from the pool\'s own rate', first: '1 Dec 2026', last: '2 Dec 2026', ack: 'Data · 2 Dec · "resolved"' },
];
function renderExc() {
  $('#excTable').innerHTML = `<thead><tr><th></th>${th('Exception')}${th('Kind')}${th('Detail')}${th('First seen')}${th('Last seen')}${th('Acknowledged', 'Who reviewed it, when, and their note.')}<th></th></tr></thead><tbody>` +
    EXC.map((x, i) => `<tr><td><span class="rag ${x.s}"></span></td><td class="k">${esc(x.name)}</td><td><span class="pill ${x.s === 'b' ? 'bad' : ''}">${x.kind}</span></td><td class="muted">${esc(x.det)}</td><td class="num">${x.first}</td><td class="num">${x.last}</td><td>${x.ack ? esc(x.ack) : '<span class="pill warn">not yet</span>'}</td><td>${x.ack ? '' : `<button class="btn sm dark" data-ack="${i}">Acknowledge</button>`}</td></tr>`).join('') + '</tbody>';
  $$('[data-ack]').forEach((b) => b.addEventListener('click', () => { const x = EXC[+b.dataset.ack]; x.ack = x.s === 'b' ? 'You · 8 Dec · "do not sign; bot to re-propose at the cap room, rest to Maple"' : 'You · 8 Dec · "watching; no new deposits into fluid GHO until liquidity recovers"'; renderExc(); toast('Acknowledged. The register keeps who and when.'); }));
  $('#excSection').dataset.rag = EXC.some((x) => x.s === 'b') ? 'b' : EXC.some((x) => !x.ack) ? 'w' : 'g';
}

/* ---------------- stress ---------------- */
function renderStress() {
  const s = +$('#ethShock').value; $('#ethShockVal').textContent = s + '%';
  const navE = NAV + ETHV * s / 100, t0 = T0();
  const big = USD[0].val, usdcDep = sum(held(USD).filter((p) => /USDC/.test(p.venue))) * 0.05;
  const sc = [
    ['Today', NAV, STABLES, t0, STABLES - FLOOR, 'none'],
    [`ETH ${s}%`, navE, STABLES, t0 + sum(ALL().filter((p) => p.eth && p.exit.w === 'T0')) * s / 100, STABLES - FLOOR, `stables rise to ${pct((STABLES / navE) * 100)} of NAV${(STABLES / navE) * 100 > TARGET + BAND ? `: above the ${TARGET + BAND}% band, a tranche into ETH is due` : ': inside the band'}`],
    ['USDC depeg −5%', NAV - usdcDep, STABLES - usdcDep, t0 - usdcDep, STABLES - usdcDep - FLOOR, `floor breached by ${usd(-(STABLES - usdcDep - FLOOR))}`],
    ['Largest venue frozen (fluid USDC)', NAV, STABLES, t0 - big, STABLES - FLOOR, `instant cash ${pct(((t0 - big) / NAV) * 100)} of NAV${(t0 - big) / NAV >= 0.5 ? ', still above the 50% rule' : ', below the 50% rule'}`],
    ['Stable rates −200 bps', NAV, STABLES, t0, STABLES - FLOOR, `income ${usd(-STABLES * 0.02)} a year; stables at ${pct(blended(USD) - 2, 2)}, below the benchmark`],
  ];
  $('#stress').innerHTML = `<thead><tr>${th('Scenario')}${th('NAV', '', 'r')}${th('Stables', '', 'r')}${th('Instant cash (T+0)', '', 'r')}${th('Floor gap', 'Stables minus the floor.', 'r')}${th('Limit that moves')}</tr></thead><tbody>` +
    sc.map(([n, a, b, c, d, e], i) => `<tr ${i === 0 ? 'class="dim"' : ''}><td class="k">${n}</td><td class="r num">${usdM(a)}</td><td class="r num">${usdM(b)}</td><td class="r num">${usdM(c)}</td><td class="r num ${d < 0 ? 'neg' : ''}">${usdM(d)}</td><td class="${d < 0 ? 'neg' : ''}">${esc(e)}</td></tr>`).join('') + '</tbody>';
}
$('#ethShock').addEventListener('input', renderStress);

/* ---------------- policy, data quality, moved, flags ---------------- */
function renderPolicy() {
  const L = limitRows(), w = { g: ['in bounds', 'ok'], w: ['near', 'warn'], b: ['breach', 'bad'] };
  const lstRow = L.find((r) => r.name.startsWith('Liquid staking'));
  const capNear = L.some((r) => r.name.includes('protocol cap') && r.status === 'w');
  const rows = [
    ['Only permitted asset classes held', 'g', 'stablecoins, ETH and liquid-staking tokens; no client token, no leverage'],
    ['Stablecoin floor', L[0].status, L[0].note],
    ['Target allocation band', L[1].status, L[1].note],
    ['Every venue in the Roles permissions', 'g', '11 of 11 held venues are permitted for MANAGER'],
    ['Single-protocol cap 30%', capNear ? 'w' : 'g', `morphoVaults ${pct((byProto.morphoVaults / NAV) * 100)}, fluid ${pct((byProto.fluid / NAV) * 100)} today${Q_OVER ? `; queued nonce 1025 would breach it (${pct(Q_AFTER)})` : ''}`],
    ['Liquid staking ≤ 30%', lstRow.status, lstRow.note],
    ['Reserve currency ≤ 80% of stables', 'g', `USDC venues ${pct((usdcA / STABLES) * 100)} of stables`],
    ['Cash within one day ≥ 50%', L[L.length - 1].status, L[L.length - 1].note],
    ['Withdrawals to the treasury wallet only', 'g', 'transfers are conditioned on the operations Safe as receiver'],
    ['Reporting: monthly report delivered', 'g', 'November report posted 3 Dec 2026'],
  ];
  $('#policyTable').innerHTML = `<thead><tr>${th('Check')}${th('Status')}${th('Detail')}</tr></thead><tbody>` + rows.map(([n, s, d]) => `<tr><td class="k">${esc(n)}</td><td><span class="pill ${w[s][1]}">${w[s][0]}</span></td><td class="muted">${esc(d)}</td></tr>`).join('') + '</tbody>';
}
function renderDQ() {
  const K = (t, v, f, k) => `<div class="card kri ${k}"><div class="t">${t}</div><div class="v">${v}</div><div class="f">${f}</div></div>`;
  $('#dqCards').innerHTML = [
    K('Stored snapshot', '47 min', 'bridge 0.04% · two nodes agree at block 24,183,442', 'g'),
    K('Live view', 'under 1 h', 'positions, Safe balances, APYs', 'g'),
    K('APYs', '19<span class="u"> live</span>', 'vaults.fyi 1 h · DeFiLlama 2 · realised 0', 'g'),
    K('Monitoring sidecar', '1 h', '14 venues · live parts', 'g'),
    K('Monitoring reference', '2 d', 'coverage and ratings, refreshed weekly', 'g'),
    K('Guardian queues', '38 min', '6 protocol authorities · Safe Transaction Service', 'g'),
    K('NAV series', 'to 8 Dec', `${PDAYS} days from 1 Apr 2026`, 'g'),
    K('Stale positions', '0', 'every position re-marked', 'g'),
  ].join('');
}
function renderMoved() {
  const M = [['ok', 'NAV +$46,120 (+0.10%), all of it yield; no flows'], ['warn', 'fluid Lend GHO free liquidity fell from $1.4M to $119k: now partly liquid'], ['', 'Steakhouse USDC 30-day rate 5.84% → 5.91%'], ['', 'Gauntlet USDC Prime 30-day rate 4.08% → 3.97%: now the stable laggard'], ['ok', 'Executed: cowswap swap 1,748,323 USDC → syrupUSDC (nonce 1024), filled 1.8 bps better than quoted'], ['bad', `New in the Safe queue: nonce 1025 Morpho deposit, fails review (protocol cap ${pct(Q_AFTER)} after)`]];
  const lbl = { ok: 'good', warn: 'watch', bad: 'breach', '': 'info' };
  $('#moved').innerHTML = M.map(([c, t]) => `<li><span class="pill ${c}">${lbl[c]}</span>${esc(t)}</li>`).join('');
  const F = [...(Q_OVER ? [['bad', 'stop', `Queued nonce 1025 would take morphoVaults to ${pct(Q_AFTER)} of NAV, over the ${CAP}% cap: do not sign; re-propose at ${usd(Q_ROOM)} (see Safe queue)`]] : []), ['warn', 'check', 'fluid GHO exit coverage 0.04×: the engine will not add to it; see Liquidity'], ['', 'info', '443,000 USDC idle for 3 days; see the rebalancing engine'], ['', 'info', 'Merkl rewards worth $5k are claimable; see Claim rewards'], ['ok', 'pass', 'Reconciliation ties at 0.04%; two RPC nodes agree']];
  $('#flags').innerHTML = F.map(([c, l, t]) => `<li><span class="pill ${c}">${l}</span>${esc(t)}</li>`).join('');
}

/* ---------------- current strategies ---------------- */
let showFree = true, showRisk = false, sortKey = 'val';
function sleeve(el, title, rows, total, opts = {}) {
  const shown = rows.filter((p) => showFree || p.val || p.idle);
  const key = (p) => (sortKey === 'apy' ? p.apy ?? -1 : p.val || 0);
  const sorted = [...shown].sort((a, b) => key(b) - key(a) || (b.apy ?? -1) - (a.apy ?? -1));
  const risk = showRisk && !opts.rewards;
  el.innerHTML = `<div class="panel"><div class="panel-h"><span class="t">${title}</span><span class="s"><b>${usdM(total)}</b> · ${pct((total / NAV) * 100)} of NAV${opts.rewards ? '' : ` · blended <b>${pct(blended(rows), 2)}</b>`}</span></div><div class="scroll"><table class="tbl">
  <thead><tr>${th('Op.', 'Pick a position for a manual move.')}<th class="col-exit">Exit${ci('Opens a withdraw on the desk.')}</th>${th('Protocol')}${th('Venue')}${th('Amount', '', 'r')}<th class="r sortable" data-sort="val">Value${sortKey === 'val' ? ' ▾' : ''}</th>${th('% NAV', '', 'r')}<th class="r sortable" data-sort="apy">APY${sortKey === 'apy' ? ' ▾' : ''}${ci('Live base APY, source labelled.')}</th>${th('MTD yield', '', 'r')}${risk ? th('Of pool', 'The fund\'s share of the venue.', 'r') + th('30d TVL', 'Change in venue TVL.', 'r') + th('Exit cov.', 'Free liquidity ÷ the position.', 'r') + th('Rating', 'Internal risk rating.') + th('Alerts', 'Open monitoring alerts.', 'r') : ''}</tr></thead><tbody>
  ${sorted.map((p) => {
    const h = !!p.val, cls = p.idle ? 'idle' : h ? '' : 'dim';
    const status = p.closed ? ' <span class="pill bad">closed by policy</span>' : !h ? ' <span class="tag">no funds</span>' : '';
    const amt = opts.rewards ? `${p.amt.toLocaleString('en-US', { maximumFractionDigits: 4 })} ${p.tok}` : p.eth ? ethAmt(p.eth) : h ? Math.round(p.val).toLocaleString('en-US') + ' ' + p.sym : '–';
    const apy = opts.rewards && !p.idle ? 'n/a' : p.apy == null ? 'n/a' : `${pct(p.apy, 2)} <span class="pill">${p.src}</span>${p.rebate ? ' <span class="pill ok">+rebate</span>' : ''}`;
    const rk = p.risk ? `<td class="r num">${p.risk[0]}%</td><td class="r num ${p.risk[1] < 0 ? 'neg' : ''}">${p.risk[1] > 0 ? '+' : ''}${p.risk[1]}%</td><td class="r num ${p.risk[2] < 1 ? 'neg' : ''}">${p.risk[2]}×</td><td><span class="pill ${p.risk[3] === 'A' ? 'ok' : 'warn'}">${p.risk[3]}</span></td><td class="r num">${p.risk[4]}</td>` : '<td></td><td></td><td></td><td></td><td></td>';
    return `<tr class="${cls}"><td>${(h && !opts.rewards) || p.idle ? '<input type="checkbox" aria-label="Select">' : '–'}</td><td class="col-exit">${p.canExit || (h && p.proto === 'morphoVaults') ? `<button class="op-ex" data-toast="Exit opens the desk with a withdraw from this vault pre-filled.">Exit</button>` : '–'}</td>
    <td ${h ? 'class="k"' : ''}>${esc(p.proto)}</td><td>${esc(p.venue)}${p.note ? ` <span class="tag">${esc(p.note)}</span>` : ''}${status}</td>
    <td class="r num">${amt}</td><td class="r num">${usd(p.val || 0)}</td><td class="r num">${pct(((p.val || 0) / NAV) * 100)}</td><td class="r num">${apy}</td><td class="r num ${p.mtd ? 'pos' : ''}">${p.mtd != null && h ? '+' + usd(p.mtd) : '–'}</td>${risk ? rk : ''}</tr>`;
  }).join('')}</tbody></table></div></div>`;
  $$('[data-sort]', el).forEach((t) => t.addEventListener('click', () => { sortKey = t.dataset.sort; renderStrat(); }));
}
function renderStrat() { sleeve($('#sleeveUsd'), 'USD', USD, STABLES); sleeve($('#sleeveEth'), 'ETH', ETH, ETHV); sleeve($('#sleeveRewards'), 'Rewards', REWARDS, REW, { rewards: true }); }
$('#freeToggle').addEventListener('change', (e) => { showFree = e.target.checked; renderStrat(); });
$('#riskToggle').addEventListener('change', (e) => { showRisk = e.target.checked; renderStrat(); });

/* ---------------- rebalancing engine ---------------- */
const DEST = {
  USD: [
    { to: 'fluid Lend GHO', proto: 'fluid', r: { '1d': 7.61, '7d': 7.41, '30d': 7.32 }, tvl: 38.6e6, have: 2890100, swap: 4.1, pair: 'USDC→GHO' },
    { to: 'maple Syrup USDC', proto: 'maple', r: { '1d': 6.81, '7d': 6.75, '30d': 6.74 }, tvl: 1.9e9, have: 5310500 },
    { to: 'morphoVaults Steakhouse USDC', proto: 'morphoVaults', r: { '1d': 6.02, '7d': 5.95, '30d': 5.91 }, tvl: 412.6e6, have: 5912000 },
    { to: 'horizon RLUSD', proto: 'horizon', r: { '1d': 5.5, '7d': 5.39, '30d': 5.42 }, tvl: 147.92e6, have: 0, swap: 2.9, pair: 'USDC→RLUSD' },
    { to: 'aave_v3 USDC', proto: 'aave_v3', r: { '1d': 4.91, '7d': 4.9, '30d': 4.86 }, tvl: 3.1e9, have: 0 },
  ],
  ETH: [
    { to: 'ether_fi weETH', proto: 'ether_fi', r: { '1d': 3.8, '7d': 3.75, '30d': 3.73 }, tvl: 6.2e9, have: 0 },
    { to: 'stakewise_v3 Genesis Vault', proto: 'stakewise_v3', r: { '1d': 3.35, '7d': 3.33, '30d': 3.32 }, tvl: 410e6, have: 0 },
    { to: 'morphoVaults Gauntlet WETH Prime', proto: 'morphoVaults', r: { '1d': 3.3, '7d': 3.29, '30d': 3.28 }, tvl: 98e6, have: 0 },
  ],
};
const SOURCES = [
  { cat: 'USD', from: '(wallet) idle in Safe [USDC]', rate: 0, size: 443000, idle: true, srcProto: null },
  { cat: 'USD', from: 'morphoVaults Gauntlet USDC Prime [gtUSDCp]', rate: 3.97, size: 3180400, srcProto: 'morphoVaults' },
  { cat: 'USD', from: 'sky Savings USDS [sUSDS]', rate: 4.5, size: 2450000, srcProto: 'sky', tok: 'USDS' },
  { cat: 'ETH', from: 'lido wstETH [wstETH]', rate: 3.37, size: 230, srcProto: 'lido' },
];
const excluded = new Set(), manual = [], state = {};
let basis = '30d';
function plan() {
  const bps = +$('#pickup').value, minMove = +$('#move').value, share = +$('#tvl').value / 100;
  const room = (p) => (CAP / 100) * NAV - (byProto[p] || 0);
  const pick = (src, d, amtIn) => {
    let amt = amtIn, why = '';
    const ceil = Math.max(0, (share * (d.tvl + amt) - d.have)); if (amt > ceil) { amt = Math.floor(ceil / 1000) * 1000; why = `sized to stay under ${Math.round(share * 100)}% of the venue`; }
    if (d.proto !== src.srcProto) { const rm = room(d.proto); if (amt > rm) { amt = Math.max(0, Math.floor(rm / 1000) * 1000); why = `sized down from ${usdM(amtIn)} so ${d.proto} stays inside the ${CAP}% protocol cap`; } }
    const r = d.r[basis], after = (r * d.tvl) / (d.tvl + amt), shareAfter = ((d.have + amt) / (d.tvl + amt)) * 100;
    const pickup = after - src.rate - (d.swap || 0) / 100;
    return { amt, after, head: r, shareAfter, pickup, gain: (amt * pickup) / 100, why };
  };
  const out = [];
  SOURCES.forEach((src, i) => {
    const ds = DEST[src.cat].filter((d) => !excluded.has(d.to) && !src.from.includes(d.to.split(' ').slice(1).join(' ')));
    const opts = ds.map((d) => ({ d, ...pick(src, d, state[i]?.amt ?? src.size) })).filter((o) => o.amt > 0).sort((a, b) => b.gain - a.gain);
    if (!opts.length) return;
    const sel = state[i]?.sel != null ? opts.find((o) => o.d.to === state[i].sel) || opts[0] : opts[0];
    const ok = sel.pickup * 100 >= bps && sel.amt >= minMove;
    out.push({ i, src, opts, sel, ok, reason: sel.pickup * 100 < bps ? `pickup ${Math.round(sel.pickup * 100)} bps under the ${bps} bps threshold` : sel.amt < minMove ? `${usdM(sel.amt)} under the ${usdM(minMove)} minimum` : '' });
  });
  manual.forEach((m, j) => { const src = { from: m.from, rate: m.rate, size: m.amt, srcProto: m.proto, cat: m.cat }; const d = DEST[m.cat].find((x) => x.to === m.to); const o = pick(src, d, m.amt); out.unshift({ i: 'm' + j, src, opts: [{ d, ...o }], sel: { d, ...o }, ok: true, manual: true }); });
  return out;
}
function moveCard(x) {
  const { src, sel: s } = x, st = state[x.i] || {};
  return `<div class="mv${st.skip ? ' skip' : ''}${x.manual ? ' manual' : ''}" data-i="${x.i}"><div class="ck"><label><input type="checkbox" data-k="skip" ${st.skip ? 'checked' : ''}> Skip</label><label><input type="checkbox" data-k="appr" ${st.appr ? 'checked' : ''}> Approve</label></div>
  <div><div class="hd">${x.manual ? '<span class="pill acc">manual</span> ' : ''}${esc(src.from)}<span class="arw">→</span>${esc(s.d.to)} <span class="k2">(deposit)</span></div>
    <div class="ln">${pct(src.rate, 2)} → <b>${pct(s.after, 2)}</b> after dilution (${pct(s.head, 2)} headline, ${basis}) · venue TVL ${usdM(s.d.tvl)} · share after ${pct(s.shareAfter)}${s.d.swap ? ` · swap ${s.d.pair} <span class="pos">${s.d.swap} bps</span> (aggregator quote, netted over 365 d)` : ''}</div>
    <div class="dest">Destination <select data-k="dest">${x.opts.map((o) => `<option value="${esc(o.d.to)}" ${o.d.to === s.d.to ? 'selected' : ''}>${esc(o.d.to)} · ${pct(o.after, 2)} after</option>`).join('')}</select><small>rates are after this deposit lands and dilutes the venue</small></div>
    ${s.d.swap ? `<div class="need">needs a ${s.d.pair.replace('→', ' → ')} swap ${src.rate ? 'between the withdraw and the deposit' : 'first'}</div>` : ''}${s.why ? `<div class="need">${esc(s.why)}</div>` : ''}</div>
  <div class="act"><div class="amt"><input value="${Math.round(s.amt)}" inputmode="numeric" data-k="amt" aria-label="Amount"><small>+${usd(s.gain)}/yr</small></div><button class="btn" data-k="go">${s.d.swap && !src.rate ? 'Swap first' : 'Execute'}</button></div></div>`;
}
function renderMoves() {
  $('#pickupVal').textContent = $('#pickup').value + ' bps'; $('#moveVal').textContent = usdM(+$('#move').value); $('#tvlVal').textContent = $('#tvl').value + '%';
  const P = plan(), ok = P.filter((x) => x.ok);
  let h = '';
  ['USD', 'ETH'].forEach((cat) => {
    const c = ok.filter((x) => x.src.cat === cat), total = cat === 'USD' ? STABLES : ETHV;
    const best = DEST[cat].filter((d) => !excluded.has(d.to)).sort((a, b) => b.r[basis] - a.r[basis])[0];
    h += `<div class="cat"><div class="cat-h"><span class="t">${cat}</span><span class="s"><b>${usdM(total)}</b> · blended <b>${pct(blended(cat === 'USD' ? USD : ETH), 2)}</b> · best permitted ${best ? esc(best.to) + ' ' + pct(best.r[basis], 2) : 'none'}${cat === 'USD' ? ' · idle $443k' : ''}</span></div>`;
    h += c.length ? c.map(moveCard).join('') : '<p class="none">Nothing clears the thresholds in this category. Laggards are noted, not traded.</p>';
    h += '</div>';
  });
  const nA = ok.filter((x) => state[x.i]?.appr && !state[x.i]?.skip).length;
  h += `<div class="cta" style="justify-content:flex-end"><span class="out">${ok.length} moves · <b>+${usd(ok.filter((x) => !state[x.i]?.skip).reduce((a, x) => a + x.sel.gain, 0))}</b> a year</span><button class="btn dark" id="bundleBtn" ${nA ? '' : 'disabled'}>Build approved moves as one bundle (${nA})</button></div>`;
  $('#moves').innerHTML = h;
  $$('#moves .mv').forEach((cardEl) => {
    const i = cardEl.dataset.i; state[i] = state[i] || {};
    cardEl.addEventListener('change', (e) => {
      const k = e.target.dataset.k;
      if (k === 'skip') state[i].skip = e.target.checked; if (k === 'appr') state[i].appr = e.target.checked; if (k === 'dest') state[i].sel = e.target.value;
      if (k === 'amt') { const v = Math.max(0, +e.target.value.replace(/[^0-9.]/g, '') || 0); if (String(i).startsWith('m')) manual[+i.slice(1)].amt = v; else state[i].amt = v; }
      renderMoves();
    });
    cardEl.addEventListener('click', (e) => { if (e.target.dataset.k === 'go') openBuild([P.find((x) => String(x.i) === i)]); });
  });
  const bb = $('#bundleBtn'); if (bb) bb.addEventListener('click', () => openBuild(ok.filter((x) => state[x.i]?.appr && !state[x.i]?.skip)));
  renderRotation(); renderReco(P);
}
['#pickup', '#move', '#tvl'].forEach((s) => $(s).addEventListener('input', renderMoves));
$$('#basis button').forEach((b) => b.addEventListener('click', () => { basis = b.dataset.b; $$('#basis button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); renderMoves(); }));
$('#exclude').innerHTML = [...DEST.USD, ...DEST.ETH].map((d) => `<button class="chipx" data-x="${esc(d.to)}" aria-pressed="false">${esc(d.to)}</button>`).join('');
$$('#exclude [data-x]').forEach((b) => b.addEventListener('click', () => { const v = b.dataset.x; excluded.has(v) ? excluded.delete(v) : excluded.add(v); b.setAttribute('aria-pressed', String(excluded.has(v))); renderMoves(); }));
function fillManual() {
  const srcs = [...held(USD).map((p) => ['USD', p]), ...held(ETH).map((p) => ['ETH', p])];
  $('#manSrc').innerHTML = srcs.map(([c, p], i) => `<option value="${i}">${c} · ${esc(p.proto)} ${esc(p.venue)} (${usdM(p.val)})</option>`).join('');
  const upd = () => { const [c] = srcs[+$('#manSrc').value]; $('#manDst').innerHTML = DEST[c].map((d) => `<option>${esc(d.to)}</option>`).join(''); };
  $('#manSrc').addEventListener('change', upd); upd();
  $('#manAdd').addEventListener('click', () => {
    const [c, p] = srcs[+$('#manSrc').value], amt = +$('#manAmt').value;
    if (!amt || amt > p.val) return toast(amt ? `More than the position holds (${usdM(p.val)}).` : 'Enter an amount.');
    manual.push({ cat: c, from: `${p.proto} ${p.venue}`, rate: p.apy, proto: p.proto, to: $('#manDst').value, amt }); renderMoves(); toast('Manual move added at the top of its category.');
  });
}
function renderRotation() {
  const from = $('#xFrom').value, to = $('#xTo').value, amt = +$('#xAmt').value || 0;
  if (!amt || from === to) { $('#xOut').innerHTML = `<p class="out">No rotation set. The split is ${pct((STABLES / NAV) * 100)} stables against a ${TARGET}% target (band ±${BAND} pts), so the policy asks for no tranche today. Enter an amount to model one.</p>`; return; }
  const srcs = (from === 'USD' ? [['(wallet) idle USDC', 443000, 0], ['morphoVaults Gauntlet USDC Prime', 3180400, 3.97], ['sky Savings USDS', 2450000, 4.5], ['morphoVaults Steakhouse USDC', 5912000, 5.91]] : [['morphoVaults Gauntlet WETH Prime', ETH[2].val, 3.28], ['stakewise_v3 Genesis Vault', ETH[0].val, 3.32]]);
  let left = amt; const take = [];
  for (const [n, v, r] of srcs) { if (left <= 0) break; const t = Math.min(v, left); take.push([n, t, r]); left -= t; }
  const dests = DEST[to].filter((d) => !excluded.has(d.to)).sort((a, b) => b.r[basis] - a.r[basis]);
  const d1 = dests[0], d2 = dests[1], a1 = Math.min(amt, Math.max(0, (CAP / 100) * NAV - (byProto[d1.proto] || 0))), a2 = amt - a1;
  const given = take.reduce((a, [, t, r]) => a + t * r / 100, 0), gained = a1 * d1.r[basis] / 100 + (a2 > 0 ? a2 * d2.r[basis] / 100 : 0);
  const newSt = from === 'USD' ? STABLES - amt : STABLES + amt, ns = (newSt / NAV) * 100;
  $('#xOut').innerHTML = `<div class="cat"><div class="cat-h"><span class="t">${from} → ${to} · ${usdM(amt)}</span><span class="s">yield <span class="${gained >= given ? 'pos' : 'neg'}">${signed(gained - given)}</span> a year · stables after <b>${pct(ns)}</b> ${Math.abs(ns - TARGET) <= BAND ? '<span class="pill ok">in band</span>' : '<span class="pill bad">outside the band</span>'}${newSt < FLOOR ? ' <span class="pill bad">floor breached</span>' : ''}</span></div>
    <ol style="padding-left:18px;font-size:13px;line-height:1.8">${take.map(([n, t, r]) => `<li>Withdraw ${usd(t)} from ${esc(n)} (${pct(r, 2)})</li>`).join('')}${left > 0 ? `<li class="neg">${usd(left)} more than the sources hold</li>` : ''}<li>Swap ${usd(amt)} ${from === 'USD' ? 'USDC → WETH' : 'WETH → USDC'} on a DEX aggregator · quote 3.1 bps</li><li>Deposit ${usd(a1)} into ${esc(d1.to)} (${pct(d1.r[basis], 2)})${a1 < amt ? ` · capped by the ${CAP}% protocol cap` : ''}</li>${a2 > 0 && d2 ? `<li>Deposit ${usd(a2)} into ${esc(d2.to)} (${pct(d2.r[basis], 2)})</li>` : ''}</ol></div>`;
}
['#xFrom', '#xTo', '#xAmt'].forEach((s) => $(s).addEventListener('input', () => { renderRotation(); renderReco(plan()); }));
function recoHtml(P) {
  const ok = P.filter((x) => x.ok && !state[x.i]?.skip), held_ = P.filter((x) => !x.ok), gain = ok.reduce((a, x) => a + x.sel.gain, 0);
  const amt = +$('#xAmt').value || 0;
  return `<h4>Fund A · rebalancing recommendation · 8 Dec 2026</h4>
  <p><b>Summary.</b> ${ok.length} move${ok.length === 1 ? '' : 's'} within categories, ${usd(ok.reduce((a, x) => a + x.sel.amt, 0))} in total, for <b>+${usd(gain)}</b> a year at today's ${basis} rates after dilution and swap costs. ${amt ? `A ${usdM(amt)} rotation ${$('#xFrom').value} → ${$('#xTo').value} is included.` : 'No rotation between categories: the split is inside its band.'} Every move stays inside the venue ceiling (${$('#tvl').value}%) and the ${CAP}% protocol cap.</p>
  <h4>Expected impact</h4><table><tr><th>Measure</th><th>Before</th><th>After</th></tr><tr><td>Stablecoin yield, blended</td><td>${pct(blended(USD), 2)}</td><td>${pct(blended(USD) + (ok.filter((x) => x.src.cat === 'USD').reduce((a, x) => a + x.sel.gain, 0) / STABLES) * 100, 2)}</td></tr><tr><td>Idle cash</td><td>${usd(443000)}</td><td>${usd(ok.some((x) => x.src.idle) ? 0 : 443000)}</td></tr><tr><td>Limits in bounds</td><td>all</td><td>all</td></tr></table>
  <h4>Actions</h4><ol>${ok.map((x) => `<li>${esc(x.src.from)} → ${esc(x.sel.d.to)}: ${usd(x.sel.amt)}, ${pct(x.src.rate, 2)} → ${pct(x.sel.after, 2)}, +${usd(x.sel.gain)}/yr${x.sel.d.swap ? `, via a ${x.sel.d.pair} swap (${x.sel.d.swap} bps)` : ''}${x.sel.why ? ` (${esc(x.sel.why)})` : ''}.</li>`).join('') || '<li>None under the current thresholds.</li>'}</ol>
  <h4>Held back by the thresholds</h4><ul>${held_.map((x) => `<li>${esc(x.src.from)} → ${esc(x.sel.d.to)}: ${esc(x.reason)}.</li>`).join('') || '<li>Nothing.</li>'}</ul>
  <p class="fine">Built in the browser from the stored snapshot. Execution goes through the proposer bot: build, Roles check, simulation, then a proposal signers confirm in the Safe app.</p>`;
}
function renderReco(P) { $('#recoView').innerHTML = recoHtml(P); }
$$('[data-copy]').forEach((b) => b.addEventListener('click', () => { const v = b.dataset.copy === 'reco' ? $('#recoView') : $('#exView'); navigator.clipboard?.writeText(v.innerText); toast('Copied. In the dashboard the Google Docs copy keeps headings and tables.'); }));

function callsFor(x) {
  const amt = Math.round(x.sel.amt).toLocaleString('en-US'), out = [];
  const dest = x.sel.d.to, tokIn = x.src.tok || 'USDC';
  if (x.src.rate) out.push(`${x.src.from.split(' [')[0]}.redeem(${amt}, receiver = Safe, owner = Safe)`);
  let tok = tokIn;
  if (x.sel.d.swap) { const [a, b] = x.sel.d.pair.split('→'); out.push(`${a}.approve(aggregator vault relayer, ${amt})`, `Aggregator order: sell ${amt} ${a} for ${b}, limit = quote − 25 bps, receiver = Safe (pre-signed)`); tok = b; }
  if (x.src.cat === 'ETH') tok = 'WETH';
  out.push(`${tok}.approve(${dest}, ${amt})`, `${dest}.deposit(${amt} ${tok}, receiver = Safe)`);
  return out;
}
function openBuild(list, title = 'Build, simulate, propose') {
  const calls = list.flatMap(callsFor), gain = list.reduce((a, x) => a + x.sel.gain, 0), swaps = list.filter((x) => x.sel.d.swap);
  modal(`<h3>${title}</h3>
  <div class="steps"><span class="done">Build</span><span class="done">Roles check</span><span class="done">Simulate</span><span class="done">Swap check</span><span class="on">Propose</span><span>Sign in Safe app</span></div>
  <p class="fine" style="margin:0 0 8px">${list.length} move${list.length > 1 ? 's' : ''} as one Safe transaction through the Roles modifier, as role MANAGER. +${usd(gain)} a year at today's rates.</p>
  <div class="calls">${calls.map((c, i) => `${i + 1}. ${esc(c)}`).join('\n')}</div>
  <ul class="checks" style="margin-top:12px">
    <li><span class="ok"></span><b>Roles</b><span>every call is allowed for MANAGER; receivers are pinned to the Safe</span></li>
    <li><span class="ok"></span><b>Simulation</b><span>succeeds on a mainnet fork · gas ${(190000 + calls.length * 48000).toLocaleString('en-US')} · no revert</span></li>
    <li><span class="ok"></span><b>Balance changes</b><span>only the tokens the moves name; nothing leaves the Safe except into the named venues</span></li>
    <li><span class="ok"></span><b>Approvals</b><span>exact amounts, no unlimited allowance left behind</span></li>
    <li><span class="ok"></span><b>Swap check</b><span>${swaps.length ? swaps.map((x) => `${x.sel.d.pair} quoted at ${x.sel.d.swap} bps, inside the 25 bps green tier`).join('; ') : 'no swap in this bundle'}</span></li>
    <li><span class="ok"></span><b>Policy after</b><span>every limit stays in bounds: the engine already sized each move to the cap room</span></li>
  </ul>
  <div class="cta"><button class="btn" disabled>Propose to the Safe</button><button class="btn ghost" id="mClose">Back</button></div>
  <p class="fine" style="margin-top:8px">Interactive demonstration: nothing is proposed. In the dashboard, Propose asks for approval in a popup and the proposer bot posts the transaction to the Safe queue; signers confirm in the Safe app.</p>`);
  $('#mClose').addEventListener('click', closeModal);
}
function modal(html) { $('#modalBody').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; }
$('#modalX').addEventListener('click', closeModal);
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

/* ---------------- rewards ---------------- */
const rsel = new Set([0, 1, 2]);
function renderRewards() {
  const claim = REWARDS.filter((r) => !r.idle && r.val >= 2);
  const tot = claim.filter((_, i) => rsel.has(i)).reduce((a, r) => a + r.val, 0), sweep = $('#sweepToggle').checked;
  $('#rewardsBox').innerHTML = `<div class="panel" style="margin-top:0"><div class="scroll"><table class="tbl"><thead><tr><th></th>${th('Distributor')}${th('Reward')}${th('Amount', '', 'r')}${th('Value', '', 'r')}${th('Claimable since')}</tr></thead><tbody>${claim.map((r, i) => `<tr><td><input type="checkbox" data-r="${i}" ${rsel.has(i) ? 'checked' : ''}></td><td class="k">${esc(r.proto)}</td><td>${esc(r.tok)}</td><td class="r num">${r.amt.toLocaleString('en-US')} ${r.tok}</td><td class="r num">${usd(r.val)}</td><td class="num muted">${['30 Nov', '2 Dec', '5 Dec'][i] || '–'} 2026</td></tr>`).join('')}</tbody></table></div>
  <div class="cta"><button class="btn" id="claimBtn" ${tot ? '' : 'disabled'}>Claim ${usd(tot)}${sweep ? ', swap to USDC and deposit' : ''}</button><span class="fine">${sweep ? 'Stage 1 claims through the Merkl distributor; stage 2 swaps GHO and USD3 to USDC on a DEX aggregator and deposits into fluid Lend USDC (6.42%).' : 'Tokens stay in the Safe after the claim.'}</span></div></div>`;
  $$('[data-r]').forEach((c) => c.addEventListener('change', () => { c.checked ? rsel.add(+c.dataset.r) : rsel.delete(+c.dataset.r); renderRewards(); }));
  $('#claimBtn').addEventListener('click', () => modal(`<h3>Claim${sweep ? ' and sweep' : ''}</h3><div class="steps"><span class="done">Build</span><span class="done">Roles check</span><span class="done">Simulate</span><span class="on">Propose</span></div><div class="calls">1. MerklDistributor.claim(users = [Safe], tokens = [${claim.filter((_, i) => rsel.has(i)).map((r) => r.tok).join(', ')}], proofs)${sweep ? `\n2. GHO.approve(aggregator vault relayer, 4,010.1)\n3. Aggregator order: sell 4,010.1 GHO for USDC, receiver = Safe (pre-signed)\n4. USDC.approve(fluid Lend USDC, ≈${Math.round(tot).toLocaleString('en-US')})\n5. fluid Lend USDC.deposit(≈${Math.round(tot).toLocaleString('en-US')} USDC, receiver = Safe)` : ''}</div><ul class="checks" style="margin-top:12px"><li><span class="ok"></span><b>Roles</b><span>claim is scoped to the Safe as the user</span></li><li><span class="ok"></span><b>Simulation</b><span>+${usd(tot)} into the Safe</span></li></ul><div class="cta"><button class="btn" disabled>Propose to the Safe</button></div><p class="fine">Interactive demonstration: no live transactions.</p>`));
}
$('#sweepToggle').addEventListener('change', renderRewards);

/* ---------------- desk ---------------- */
const Pd = (name, c, l, actions, extra = {}) => ({ name, c, l, actions, ...extra });
const DESK = [
  Pd('Aave', '#9a8cf0', 'A', ['deposit', 'withdraw', 'claim'], { tokens: ['USDC', 'USDT', 'WETH'] }),
  Pd('Curve', '#121a2e', 'C', ['join', 'exit']),
  Pd('Lido', '#e4785e', 'L', ['deposit', 'withdraw', 'claim'], { tokens: ['ETH', 'stETH'] }),
  Pd('Spark', '#f06b6b', 'S', ['deposit', 'withdraw'], { tokens: ['USDC', 'WETH'] }),
  Pd('Stader', '#3fa06b', 'S', ['deposit', 'unstake', 'claim'], { tokens: ['ETH'] }),
  Pd('Compound', '#0f3d2e', 'C', ['deposit', 'withdraw', 'claim'], { tokens: ['USDC'] }),
  Pd('DEX aggregator', '#123d9a', 'C', ['swap', 'twap', 'limit', 'unwrap', 'wrap'], { tokens: ['USDC', 'USDS', 'GHO', 'WETH'], cmd: 'cowswap' }),
  Pd('Uniswap', '#e0549b', 'U', ['swap']),
  Pd('StakeWise', '#2b2f45', 'S', ['stake', 'harvest', 'mint', 'burn', 'unstake', 'claim', 'stake-and-mint'], { tokens: ['ETH'] }),
  Pd('Sky', '#e86aa6', 'S', ['withdraw', 'redeem', 'deposit'], { tokens: ['USDS', 'USDC'] }),
  Pd('Origin', '#2f6ae0', 'O', ['swap', 'withdraw', 'claim']),
  Pd('Merkl', '#232a3d', 'M', ['claim'], { tokens: ['GHO', 'USDC', 'USD3'] }),
  Pd('Fluid', '#2563eb', 'F', ['deposit', 'withdraw', 'claim'], { tokens: ['USDC', 'GHO'], vaults: { USDC: ['fUSDC'], GHO: ['fGHO'] } }),
  Pd('Morpho', '#2470ff', 'M', ['deposit', 'withdraw', 'redeem'], { tokens: ['USDC', 'WETH'], vaults: { USDC: ['Steakhouse USDC', 'Gauntlet USDC Prime', 'Steakhouse High Yield USDC'], WETH: ['Gauntlet WETH Prime'] } }),
  Pd('ether.fi', '#7b6bd6', 'E', ['wrap', 'unwrap', 'deposit', 'withdraw', 'claim'], { tokens: ['ETH', 'eETH', 'weETH'] }),
  Pd('Aave Horizon', '#4b4b4b', 'A', ['deposit', 'withdraw'], { tokens: ['RLUSD', 'USDC'] }),
  Pd('Pendle', '#333', 'P', ['buy', 'sell', 'redeem']),
  Pd('Treasury wallet', '#c8401c', 'T', ['transfer'], { tokens: ['USDC', 'WETH'], vaults: { USDC: ['to the operations Safe'], WETH: ['to the operations Safe'] } }),
];
const BAL = { USDC: 443000, USDT: 0, WETH: 12.4, ETH: 3.1, USDS: 0, GHO: 0, stETH: 0, COMP: 8.38, eETH: 0, weETH: 3400, RLUSD: 0, USD3: 217.8 };
const ACT = { deposit: 'Supply from the Safe', withdraw: 'Back to the Safe', claim: 'Rewards to the Safe', swap: 'Sell one token for another', stake: 'Stake ETH', unstake: 'Enter the exit queue', redeem: 'Redeem shares', wrap: 'Wrap', unwrap: 'Unwrap', transfer: 'Between the fund\'s own Safes', join: 'Add liquidity', exit: 'Remove liquidity', twap: 'Split over time', limit: 'At a price' };
const desk = {};
const crumb = (t, s) => `<span class="crumb">${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span>`;
function renderDesk() {
  const p = DESK.find((x) => x.name === desk.p), parts = [];
  if (p) parts.push(`<span class="crumb"><span class="ico" style="background:${p.c};width:18px;height:18px;font-size:9px">${p.l}</span>${esc(p.name)}</span>`);
  if (desk.a) parts.push(crumb(desk.a[0].toUpperCase() + desk.a.slice(1), ACT[desk.a]));
  if (desk.t) parts.push(crumb(`${desk.t} (${(BAL[desk.t] || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`));
  if (desk.amt) parts.push(crumb(desk.amt));
  if (desk.v) parts.push(crumb(desk.v));
  let h = `<div class="desk-intent"><div class="t">Building for Fund A</div><div class="s">${parts.length ? parts.join('') + ' <button class="lnk" data-reset>start over</button>' : '<span class="muted">Pick a protocol to begin.</span>'}</div></div>`;
  if (!p) h += `<div class="desk-step"><div class="n">Select a protocol</div><div class="protos">${DESK.map((x) => `<button class="proto" data-p="${esc(x.name)}"><span class="ico" style="background:${x.c}">${x.l}</span><span><b>${esc(x.name)}</b><small>${x.actions.join(' · ')}</small></span></button>`).join('')}</div></div>`;
  else if (!desk.a) h += `<div class="desk-step"><div class="n">Action<small>what the Roles allow at ${esc(p.name)}</small></div><div class="chips">${p.actions.map((a) => `<button class="chip" data-a="${a}">${a}<small>${ACT[a] || ''}</small></button>`).join('')}</div></div>`;
  else if (!desk.t) h += `<div class="desk-step"><div class="n">Token<small>filtered by the Safe's balances</small></div><div class="chips">${(p.tokens || ['USDC', 'WETH']).map((t) => `<button class="chip" data-t="${t}" ${BAL[t] || desk.a !== 'deposit' ? '' : 'disabled style="opacity:.45"'}>${t}<small>${(BAL[t] || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}</small></button>`).join('')}</div></div>`;
  else if (!desk.amt) h += `<div class="desk-step"><div class="n">Amount</div><div><div class="chips">${['all', '50%', '25%'].map((a) => `<button class="chip" data-amt="${a}">${a}</button>`).join('')}</div><div class="chips" style="margin-top:8px"><input id="dAmt" class="inp mono" placeholder="or type an amount" style="width:200px"> <button class="btn ghost sm" id="dAmtGo">Use</button></div></div></div>`;
  else if (p.vaults && !desk.v) h += `<div class="desk-step"><div class="n">${desk.a === 'transfer' ? 'Destination' : 'Vault or market'}<small>only the ones the Roles permit</small></div><div class="chips">${(p.vaults[desk.t] || []).map((v) => `<button class="chip" data-v2="${esc(v)}">${esc(v)}</button>`).join('')}</div></div>`;
  else {
    const cmd = `${p.cmd || p.name.toLowerCase().replace(/[^a-z]/g, '')} ${desk.a} ${desk.amt} ${desk.t}${desk.v ? ' ' + desk.v.toLowerCase() : ''}`;
    h += `<div class="desk-step"><div class="n">Command<small>as the bot reads it</small></div><div><span class="desk-cmd">${esc(cmd)}</span>
      <div class="cta"><button class="btn" id="dBuild">Build &amp; simulate</button><button class="btn ghost" data-reset>Start over</button></div>
      <p class="fine" style="margin-top:8px">Build runs the bot's builders and permission engine, then a fork simulation. Proposing stays behind your approval in the popup; signers confirm in the Safe app.</p><div id="dSim"></div></div></div>`;
  }
  $('#desk').innerHTML = h;
  const on = (sel, fn) => $$(sel, $('#desk')).forEach((b) => b.addEventListener('click', () => { fn(b); renderDesk(); }));
  on('[data-p]', (b) => (desk.p = b.dataset.p)); on('[data-a]', (b) => (desk.a = b.dataset.a)); on('[data-t]', (b) => (desk.t = b.dataset.t));
  on('[data-amt]', (b) => (desk.amt = b.dataset.amt)); on('[data-v2]', (b) => (desk.v = b.dataset.v2)); on('[data-reset]', () => Object.keys(desk).forEach((k) => delete desk[k]));
  const go = $('#dAmtGo'); if (go) go.addEventListener('click', () => { const v = $('#dAmt').value.trim(); if (v) { desk.amt = v; renderDesk(); } });
  const bd = $('#dBuild'); if (bd) bd.addEventListener('click', () => {
    const t = desk.t, n = desk.amt === 'all' ? BAL[t] : desk.amt.endsWith('%') ? (BAL[t] * parseFloat(desk.amt)) / 100 : +desk.amt;
    const nf = (n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 }), tgt = desk.v || p.name;
    const morphoAfter = p.name === 'Morpho' && desk.a === 'deposit' ? ((byProto.morphoVaults + (t === 'WETH' ? n * ETH_PX : n)) / NAV) * 100 : null;
    const capLine = morphoAfter == null ? '<li><span class="ok"></span><b>Policy after</b><span>every limit stays in bounds</span></li>'
      : morphoAfter > CAP ? `<li><span class="ba"></span><b>Policy after</b><span>morphoVaults would reach ${pct(morphoAfter)} of NAV, over the ${CAP}% cap. Build allowed, but the Safe review will mark it do not sign; ${usd(Q_ROOM)} fits.</span></li>`
      : `<li><span class="${morphoAfter >= CAP * 0.9 ? 'wa' : 'ok'}"></span><b>Policy after</b><span>morphoVaults ${pct(morphoAfter)} of NAV, inside the ${CAP}% cap</span></li>`;
    $('#dSim').innerHTML = `<div class="simbox"><ul class="checks">
      <li><span class="ok"></span><b>Built</b><span>${['deposit', 'stake', 'swap', 'wrap', 'join'].includes(desk.a) ? `2 calls: ${t}.approve(${esc(tgt)}, ${nf}); ${esc(tgt)}.${desk.a}(${nf} ${t})` : `1 call: ${esc(tgt)}.${desk.a}(${nf} ${t})`}</span></li>
      <li><span class="ok"></span><b>Roles</b><span>allowed for MANAGER · receiver must be the Safe (avatar)</span></li>
      <li><span class="ok"></span><b>Simulation</b><span>success on a mainnet fork · gas 238,114</span></li>
      <li><span class="ok"></span><b>Balance change</b><span>−${nf} ${t} from the Safe, vault shares to the Safe</span></li>
      ${capLine}
    </ul><div class="cta"><button class="btn" disabled>Propose to the Safe</button></div><p class="fine" style="margin-top:6px">Interactive demonstration: no live transactions. In the dashboard this opens the approval popup, then the bot proposes.</p></div>`;
  });
}

/* ---------------- Safe queue ---------------- */
function renderQueue() {
  const policyLi = Q_OVER
    ? `<li><span class="ba"></span><b>Policy after</b><span>morphoVaults rises to ${pct(Q_AFTER)} of NAV, over the ${CAP}% protocol cap by ${usd(Q_EXCESS)}</span></li>`
    : `<li><span class="${Q_AFTER >= CAP * 0.9 ? 'wa' : 'ok'}"></span><b>Policy after</b><span>morphoVaults rises to ${pct(Q_AFTER)} of NAV, inside the ${CAP}% cap</span></li>`;
  const verdict = Q_OVER
    ? `<div class="flag b"><b>Do not sign: limit breach.</b> The calls pass the Roles, but the deposit would take morphoVaults to ${pct(Q_AFTER)} of NAV against a ${CAP}% cap, with no tolerance in the rule. Resize to ${usd(Q_ROOM)} (the room left) and send the other ${usd(Q_AMT - Q_ROOM)} to the next permitted venue, Maple Syrup USDC.</div>`
    : '<div class="flag g">Within every limit after the deposit.</div>';
  $('#queue').innerHTML = `<div class="desk-intent"><div class="t">Main Safe · threshold 2 of 3 · manager Safe 2 of 2 · 2 queued</div></div>
  <div class="q"><div class="q-h"><div class="t">Nonce 1025 · morpho deposit 443,000 USDC steakhouse usdc ${Q_OVER ? '<span class="pill bad">do not sign · breach</span>' : ''}<small>proposed by the bot from the desk · 14 minutes ago · through the Roles modifier as MANAGER · Safe tx hash 0x7c1e…a02d</small></div>
    <div class="sigs"><i class="on"></i><i></i><i></i>&nbsp;1 of 2 signatures</div></div>
    <div class="cta"><button class="btn dark sm" data-rev="1">Review</button><button class="btn ghost sm" data-toast="Re-runs the fork simulation against the latest block.">Simulate again</button><button class="btn sm" ${Q_OVER ? 'disabled title="The review marks this transaction do not sign"' : 'data-toast="Signing happens in your own browser wallet, as in the Safe app. This demonstration holds no key."'}>Sign</button><button class="btn ghost sm" data-toast="Only the proposer (the bot) may delete a queued transaction. Here it would be replaced by a resized proposal.">Delete</button></div>
    <div class="q-body" id="rev1">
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
        ${policyLi}</ul>
        ${verdict}
        <div class="flag g">Same calldata as the desk built; the Safe tx hash computed here matches the Safe service.</div></div>
    </div></div>
  <div class="q"><div class="q-h"><div class="t">Nonce 1026 · cowswap swap 181000 USDC RLUSD <span class="pill ok">review passed</span><small>proposed by the bot from the rebalancing engine · 9 minutes ago · approval and setPreSignature under Roles</small></div>
    <div class="sigs"><i></i><i></i><i></i>&nbsp;0 of 2 signatures</div></div>
    <div class="cta"><button class="btn dark sm" data-rev="2">Review</button><button class="btn sm" data-toast="Signing happens in your own browser wallet. This demonstration holds no key.">Sign</button></div>
    <div class="q-body" id="rev2" hidden><div><h4>Decoded calls</h4><div class="calls" style="margin-top:0">1. USDC.approve(aggregator vault relayer, 181,000.00)
2. GPv2Settlement.setPreSignature(orderUid 0x91f3…, true)
   order: sell 181,000 USDC, buy ≥ 180,946 RLUSD, receiver = Safe</div></div>
    <div><h4>Security review</h4><ul class="checks"><li><span class="ok"></span><b>Roles</b><span>swap group USDC → RLUSD permitted</span></li><li><span class="ok"></span><b>Receiver</b><span>the Safe</span></li><li><span class="ok"></span><b>Limit price</b><span>quote − 25 bps; quote 2.9 bps</span></li><li><span class="ok"></span><b>Policy after</b><span>horizon 0.4% of NAV; every limit in bounds</span></li></ul></div></div></div>
  <div class="q"><div class="fine">Recently executed: fluid withdraw 700000 USDC fusdc (nonce 1023) · cowswap swap 1748323 USDC SYRUPUSDC (nonce 1024)</div></div>`;
  $$('[data-rev]').forEach((b) => b.addEventListener('click', () => { const el = $('#rev' + b.dataset.rev); el.hidden = !el.hidden; }));
  $('#safeSection').dataset.rag = Q_OVER ? 'b' : 'g';
}

/* ---------------- aggregator swap ---------------- */
const TOK = { USDC: 1, USDS: 1, GHO: 0.9995, RLUSD: 1.0001, WETH: ETH_PX, wstETH: 1823.1, syrupUSDC: 1.124, COMP: 11.2, USD3: 1.19, sUSDe: 1.17 };
const SELLSET = ['USDC', 'USDS', 'GHO', 'RLUSD', 'WETH', 'syrupUSDC', 'COMP', 'USD3', 'sUSDe'], BUYSET = ['USDC', 'USDS', 'GHO', 'RLUSD', 'WETH', 'wstETH', 'syrupUSDC'];
const NOTBUILD = ['sUSDe'];
const sw = { sell: 'USDC', buy: 'RLUSD', amt: '181000', pick: null };
function quote() {
  const a = +sw.amt || 0; if (!a || !sw.sell || !sw.buy || sw.sell === sw.buy) return null;
  const eth = [sw.sell, sw.buy].some((t) => /ETH/.test(t)), feeBps = eth ? 4.2 : 2.9, slip = eth ? 0.5 : 0.1;
  const out = (a * TOK[sw.sell]) / TOK[sw.buy] * (1 - feeBps / 1e4);
  return { out, min: out * (1 - slip / 100), feeBps, slip, feeUsd: a * TOK[sw.sell] * feeBps / 1e4, rate: out / a };
}
function renderSwap() {
  const q = quote(), f = (v, t) => v.toLocaleString('en-US', { maximumFractionDigits: /ETH/.test(t) ? 4 : 2 });
  $('#swap').innerHTML = `<div class="sw-card">
    <div class="sw-box"><div class="sw-lbl">Sell</div><div class="sw-row"><input id="swAmt" class="sw-in" inputmode="decimal" value="${esc(sw.amt)}" aria-label="Sell amount"><button class="sw-tok" data-pick="sell">${sw.sell || 'Select'} ▾</button></div><div class="sw-sub"><span>${q ? '≈ ' + usd((+sw.amt) * TOK[sw.sell]) : ''}</span><span>balance ${f(BAL[sw.sell] || 0, sw.sell)}</span></div></div>
    <button class="sw-flip" id="swFlip" title="Switch sell and buy">⇅</button>
    <div class="sw-box"><div class="sw-lbl">Buy</div><div class="sw-row"><div class="sw-in">${q ? f(q.out, sw.buy) : '0'}</div><button class="sw-tok" data-pick="buy">${sw.buy || 'Select'} ▾</button></div><div class="sw-sub"><span>${q ? '≈ ' + usd(q.out * TOK[sw.buy]) : ''}</span><span>balance ${f(BAL[sw.buy] || 0, sw.buy)}</span></div></div>
    ${q ? `<dl class="sw-kv"><dt>Rate</dt><dd>1 ${sw.sell} = ${q.rate.toFixed(/ETH/.test(sw.buy + sw.sell) ? 6 : 4)} ${sw.buy}</dd><dt>Expected</dt><dd>${f(q.out, sw.buy)} ${sw.buy}</dd><dt>Minimum received</dt><dd>${f(q.min, sw.buy)} ${sw.buy}</dd><dt>Fee (network and protocol)</dt><dd>${usd(q.feeUsd)} · ${q.feeBps} bps</dd><dt>Slippage tolerance</dt><dd>${q.slip}% · aggregator dynamic</dd><dt>Swap check</dt><dd><span class="pill ok">green · under 25 bps</span></dd><dt>Quote age</dt><dd>12 s · refreshes every 30 s</dd></dl>` : ''}
    <button class="btn sw-cta" id="swGo" ${q && +sw.amt <= (BAL[sw.sell] || 0) ? '' : 'disabled'}>${!q ? 'Select two different tokens' : +sw.amt > (BAL[sw.sell] || 0) ? 'Not enough ' + sw.sell : 'Execute: build, simulate, propose'}</button>
    ${sw.pick ? `<div class="picker"><div class="picker-h"><span>Select a token to ${sw.pick}</span><button class="lnk" id="pkX">close</button></div><div class="picker-l">${(sw.pick === 'sell' ? SELLSET : BUYSET).map((t) => `<button data-tok="${t}" ${NOTBUILD.includes(t) ? 'disabled title="The bot\'s registry cannot build this token"' : ''}><span><b>${t}</b>${NOTBUILD.includes(t) ? ' <span class="tag">not buildable</span>' : ''}</span><span class="num muted">${f(BAL[t] || 0, t)}</span></button>`).join('')}</div></div>` : ''}
  </div>
  <div class="sw-side"><p class="fine">Sell and buy lists are the aggregator <b>swap</b> groups of this fund's Roles permissions: any token in a group's sell set may be sold for any token in its buy set. Tokens the bot's registry cannot build are greyed out.</p><p class="fine">Quote, fee and slippage come from a DEX aggregator through the bot, the same call the chat flow makes; slippage is the aggregator's dynamic tolerance for the pair and size.</p><p class="fine">Execute builds the approval and <code>setPreSignature</code> steps under Roles, simulates them and, after your approval, proposes the Safe transaction and submits the order. It fills once solvers match it; nothing is signed on this page.</p></div>`;
  $('#swAmt').addEventListener('change', (e) => { sw.amt = e.target.value.replace(/[^0-9.]/g, ''); renderSwap(); });
  $('#swFlip').addEventListener('click', () => { if (BUYSET.includes(sw.sell) && SELLSET.includes(sw.buy)) { [sw.sell, sw.buy] = [sw.buy, sw.sell]; renderSwap(); } else toast('That direction is not in the Roles swap groups.'); });
  $$('[data-pick]').forEach((b) => b.addEventListener('click', () => { sw.pick = b.dataset.pick; renderSwap(); }));
  $$('[data-tok]').forEach((b) => b.addEventListener('click', () => { sw[sw.pick] = b.dataset.tok; sw.pick = null; renderSwap(); }));
  const x = $('#pkX'); if (x) x.addEventListener('click', () => { sw.pick = null; renderSwap(); });
  $('#swGo').addEventListener('click', () => modal(`<h3>Aggregator swap · build, simulate, propose</h3><div class="steps"><span class="done">Quote</span><span class="done">Build</span><span class="done">Roles check</span><span class="done">Simulate</span><span class="on">Propose</span><span>Order on a DEX aggregator</span></div><div class="calls">1. ${sw.sell}.approve(aggregator vault relayer, ${(+sw.amt).toLocaleString('en-US')})\n2. GPv2Settlement.setPreSignature(orderUid, true)\n   sell ${(+sw.amt).toLocaleString('en-US')} ${sw.sell}, buy ≥ ${f(q.min, sw.buy)} ${sw.buy}, receiver = Safe</div><ul class="checks" style="margin-top:12px"><li><span class="ok"></span><b>Roles</b><span>${sw.sell} → ${sw.buy} is in a permitted swap group</span></li><li><span class="ok"></span><b>Swap check</b><span>${q.feeBps} bps against the 25 bps green tier</span></li><li><span class="ok"></span><b>Simulation</b><span>success · the pre-signature is set, nothing else moves</span></li></ul><div class="cta"><button class="btn" disabled>Propose to the Safe</button></div><p class="fine">Interactive demonstration: no live transactions.</p>`));
}

/* ---------------- executed ---------------- */
const TXS = [
  { d: '2026-11-25', kind: 'within', src: 'bot', t: 'morphoVaults Gauntlet USDC Prime → fluid Lend USDC', amt: 1500000, before: 4.08, after: 6.38 },
  { d: '2026-11-27', kind: 'rewards', src: 'dashboard', t: 'Merkl claim, swept to USDC and deposited into fluid Lend USDC', amt: 6210 },
  { d: '2026-12-01', kind: 'within', src: 'dashboard', t: 'fluid withdraw 700,000 USDC (fUSDC) to fund the Maple deposit', amt: 700000, before: 6.4, after: 6.74 },
  { d: '2026-12-02', kind: 'swap', src: 'bot', t: 'cowswap 1,748,323 USDC → syrupUSDC', amt: 1748323, quoted: 1555447.1, filled: 1555726.3 },
  { d: '2026-12-04', kind: 'other', src: 'Safe UI', t: 'Safe owner rotation: one signer replaced (threshold unchanged, 2 of 3)', amt: 0 },
  { d: '2026-12-06', kind: 'rotation', src: 'bot', t: 'USD → ETH tranche: 1,200,000 USDC to WETH, deposited into StakeWise Genesis', amt: 1200000, before: 5.1, after: 3.32 },
];
function renderExec() {
  const a = $('#exFrom').value, b = $('#exTo').value, xs = TXS.filter((x) => x.d >= a && x.d <= b);
  const g = (k) => xs.filter((x) => x.kind === k), srcTag = (s) => `<span class="pill ${s === 'Safe UI' ? 'warn' : 'acc'}">${s}</span>`;
  const day = (d) => new Date(d + 'T00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  $('#exView').innerHTML = `<h4>Fund A · executed ${day(a)} to ${day(b)} 2026</h4>
  <p><b>Summary.</b> ${xs.length} transaction${xs.length === 1 ? '' : 's'} on the main Safe and the manager Safe: ${g('within').length} move${g('within').length === 1 ? '' : 's'} within a category, ${g('rotation').length} rotation, ${g('swap').length} swap, ${g('rewards').length} reward sweep and ${g('other').length} other. ${xs.some((x) => x.src === 'Safe UI') ? 'One came from outside the desk (the Safe UI) and is listed for review.' : 'All came through the desk.'}</p>
  ${g('within').length ? `<h4>Moves within a category</h4><ol>${g('within').map((x) => `<li>${day(x.d)} · ${esc(x.t)} · ${usd(x.amt)} · ${pct(x.before, 2)} → ${pct(x.after, 2)}, +${usd(x.amt * (x.after - x.before) / 100)}/yr ${srcTag(x.src)}</li>`).join('')}</ol>` : ''}
  ${g('rotation').length ? `<h4>Rotations between categories</h4><ol>${g('rotation').map((x) => `<li>${day(x.d)} · ${esc(x.t)} · policy tranche toward the ${TARGET}/${100 - TARGET} target ${srcTag(x.src)}</li>`).join('')}</ol>` : ''}
  ${g('swap').length ? `<h4>Swaps against their quote</h4><table><tr><th>Date</th><th>Order</th><th>Quoted</th><th>Filled</th><th>vs quote</th></tr>${g('swap').map((x) => `<tr><td>${day(x.d)}</td><td>${esc(x.t)}</td><td>${x.quoted.toLocaleString('en-US')}</td><td>${x.filled.toLocaleString('en-US')}</td><td class="pos">+${((x.filled / x.quoted - 1) * 1e4).toFixed(1)} bps</td></tr>`).join('')}</table>` : ''}
  ${g('rewards').length ? `<h4>Rewards claimed and swept</h4><ul>${g('rewards').map((x) => `<li>${day(x.d)} · ${esc(x.t)} · ${usd(x.amt)} ${srcTag(x.src)}</li>`).join('')}</ul>` : ''}
  ${g('other').length ? `<h4>Anything else</h4><ul>${g('other').map((x) => `<li>${day(x.d)} · ${esc(x.t)} ${srcTag(x.src)}</li>`).join('')}</ul>` : ''}
  ${xs.length ? '<h4>Policy checks after</h4><p>Every limit in bounds at the end of the period; morphoVaults and fluid near the 30% protocol cap.</p>' : '<p class="fine">Nothing executed in this window.</p>'}`;
}
['#exFrom', '#exTo'].forEach((s) => $(s).addEventListener('change', renderExec));

/* ---------------- permissions ---------------- */
const SEL = { deposit: '0x6e553f65', withdraw: '0xb460af94', redeem: '0xba087652', supply: '0x617ba037', aaveWithdraw: '0x69328dec', submit: '0xa1903eab', buyGem: '0x8d7ef9bb', sellGem: '0x95991276' };
const PERM = [
  { n: 'Morpho', k: 14, acts: 'deposit · withdraw · approve', main: 'dep', assets: ['USDC', 'WETH', 'steakUSDC', 'gtUSDCp', 'gtWETH'], fns: [['deposit', 'deposit(uint256,address)', SEL.deposit, 'Lets the Safe deposit into the vault, shares paid to the Safe only.', 'receiver must be the Safe (avatar)'], ['withdraw', 'withdraw(uint256,address,address)', SEL.withdraw, 'Lets the Safe withdraw from the vault back to itself.', 'receiver and owner must be the Safe'], ['redeem', 'redeem(uint256,address,address)', SEL.redeem, 'Lets the Safe redeem vault shares for the underlying.', 'receiver and owner must be the Safe']] },
  { n: 'Aave v3', k: 10, acts: 'deposit · withdraw · claim +1', main: 'dep', addr: '0x8787…4E2', assets: ['USDC', 'USDT', 'WETH', 'osETH'], fns: [['supply', 'supply(address,uint256,address,uint16)', SEL.supply, 'Lets the Safe supply a listed asset to the pool.', 'asset must be one of USDC, USDT, WETH, osETH; onBehalfOf must be the Safe'], ['withdraw', 'withdraw(address,uint256,address)', SEL.aaveWithdraw, 'Lets the Safe withdraw its supply back to itself.', 'to must be the Safe']] },
  { n: 'Compound v3', k: 6, acts: 'deposit · withdraw · claim +2', main: 'dep', assets: ['USDC', 'COMP'] },
  { n: 'Fluid', k: 5, acts: 'deposit · withdraw · claim +1', main: 'dep', assets: ['USDC', 'GHO', 'fUSDC', 'fGHO'] },
  { n: 'Sky', k: 3, acts: 'swap · approve', main: 'swp', addr: '0xa188…f98c', assets: ['USDC', 'USDS', 'sUSDS'], fns: [['buyGem', 'buyGem(address,uint256)', SEL.buyGem, 'Lets the Safe swap USDS for USDC one-to-one through the Sky peg module, paid to the Safe only.', 'usr must be the Safe (avatar)'], ['sellGem', 'sellGem(address,uint256)', SEL.sellGem, 'Lets the Safe swap USDC for USDS one-to-one through the Sky peg module, paid to the Safe only.', 'usr must be the Safe (avatar)']] },
  { n: 'Spark', k: 6, acts: 'deposit · withdraw · approve', main: 'dep', assets: ['USDC', 'WETH', 'wstETH'] },
  { n: 'StakeWise', k: 1, acts: 'deposit · stake · unstake +2', main: 'stk', assets: ['ETH', 'osETH'] },
  { n: 'Lido', k: 2, acts: 'stake · unstake · claim +1', main: 'stk', addr: '0xae7a…fE84', assets: ['ETH', 'stETH', 'wstETH'], fns: [['stake', 'submit(address)', SEL.submit, 'Lets the Safe stake ETH for stETH.', 'may send ETH; referral is free']] },
  { n: 'ether.fi', k: 5, acts: 'withdraw · stake · unstake +4', main: 'stk', assets: ['ETH', 'eETH', 'weETH'] },
  { n: 'Stader', k: 3, acts: 'deposit · unstake · claim +1', main: 'stk', assets: ['ETH', 'ETHx'] },
  { n: 'Rocket Pool', k: 1, acts: 'deposit', main: 'stk', assets: ['ETH', 'rETH'] },
  { n: 'Aave Horizon', k: 2, acts: 'deposit · withdraw · approve', main: 'dep', assets: ['RLUSD', 'USDC'] },
  { n: 'Maple', k: 2, acts: 'deposit · request redeem', main: 'dep', assets: ['USDC', 'syrupUSDC'] },
  { n: 'DEX aggregator', k: 2, acts: 'swap · approve · presign', main: 'swp', assets: ['USDC', 'USDS', 'GHO', 'WETH', 'RLUSD', 'syrupUSDC'] },
  { n: 'Merkl', k: 1, acts: 'claim', main: 'clm', assets: ['GHO', 'USDC', 'USD3'] },
  { n: 'Uniswap v3', k: 2, acts: 'collect fees · swap', main: 'swp', assets: ['WETH', 'USDC'] },
];
PERM.forEach((p) => { if (!p.fns) p.fns = p.acts.split(' · ').filter((a) => !/^\+|approve/.test(a)).map((a) => [a.replace(/ \+\d+$/, ''), '', '', `Lets the Safe ${a.replace(/ \+\d+$/, '')} at ${p.n}.`, 'receiver must be the Safe (avatar)']); p.f = p.fns.length + p.k * 2; });
const COL = { dep: '#7fb0ff', swp: '#b9a6ff', stk: '#4ccf93', clm: '#e6b450' };
let permSel = null, permMode = 'map';
function renderPerm() {
  const q = $('#permAsset').value.trim().toLowerCase().split(/[ ,]+/).filter(Boolean);
  const match = (p) => !q.length || q.some((t) => p.assets.some((a) => a.toLowerCase().includes(t)));
  const contracts = PERM.reduce((a, p) => a + p.k, 0), fns = PERM.reduce((a, p) => a + p.f, 0);
  $('#permKpis').innerHTML = card('Protocols in the Roles', PERM.length, 'Main · Ethereum') + card('Contracts the role may call', contracts, 'every function named') + card('Functions allowed', fns, `${Math.round(fns * 0.62)} with conditions · ${fns - Math.round(fns * 0.62)} with any arguments`) + card('Role and modifier', 'MANAGER', 'Roles modifier <span class="addr">0x0d1e…5eed</span>');
  $('#permWrap').hidden = permMode !== 'map'; $('#permList').hidden = permMode !== 'list';
  if (permMode === 'list') {
    $('#permList').innerHTML = `<table class="tbl"><thead><tr>${th('Protocol')}${th('Function')}${th('Selector')}${th('What it lets the Safe do')}${th('Conditions')}${th('ETH')}${th('Delegatecall')}</tr></thead><tbody>${PERM.filter(match).flatMap((p) => p.fns.map((f) => `<tr><td class="k">${esc(p.n)}</td><td class="mono">${esc(f[1] || f[0])}</td><td class="mono muted">${f[2] || '–'}</td><td>${esc(f[3])}</td><td class="muted">${esc(f[4])}</td><td>${f[4].includes('send ETH') ? 'yes' : 'no'}</td><td>no</td></tr>`)).join('')}</tbody></table>`;
    return;
  }
  const n = PERM.length, H = 70 + n * 52, ay = H / 2;
  let g = `<rect x="22" y="${ay - 40}" width="176" height="80" rx="10" fill="#18213f" stroke="#ff8463"/><text x="38" y="${ay - 14}" fill="#fff" font-size="13" font-weight="600">Avatar Safe</text><text x="38" y="${ay + 4}" fill="#9aa3bf" font-size="10.5">Main · Ethereum</text><text x="38" y="${ay + 18}" fill="#9aa3bf" font-size="10" font-family="JetBrains Mono,monospace">0x5afe…a11c</text><text x="38" y="${ay + 32}" fill="#eef1fa" font-size="10.5">role MANAGER</text>`;
  PERM.forEach((p, i) => {
    const y = 36 + i * 52, cy = y + 22, m = match(p), c = COL[p.main];
    g += `<path d="M198 ${ay} C 330 ${ay}, 330 ${cy}, 470 ${cy}" fill="none" stroke="${c}" stroke-width="${permSel === i ? 2.6 : 1.3}" opacity="${m ? 0.9 : 0.18}"/>`;
    g += `<text x="462" y="${cy - 4}" fill="#eef1fa" font-size="10.5" text-anchor="end" opacity="${m ? 1 : 0.3}" paint-order="stroke" stroke="#0f1529" stroke-width="4">${esc(p.acts)}</text>`;
    g += `<g class="nd${permSel === i ? ' on' : ''}${m ? '' : ' dim'}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(p.n)}"><rect class="box" x="470" y="${y}" width="290" height="44" rx="8" ${m ? '' : 'stroke-dasharray="4 3"'}/><rect x="470" y="${y}" width="3" height="10" fill="${c}"/><text x="486" y="${y + 19}" fill="#fff" font-size="12.5" font-weight="600">${p.k > 1 ? '▸ ' : ''}${esc(p.n)}</text><text x="486" y="${y + 34}" fill="#9aa3bf" font-size="10.5">${p.k > 1 ? `${p.k} contracts · click to open` : 'one contract · click to open'}</text></g>`;
  });
  $('#permMap').innerHTML = `<svg viewBox="0 0 780 ${H}" role="img" aria-label="Roles permissions map">${g}</svg>`;
  $$('#permMap .nd').forEach((el) => { const f = () => { permSel = +el.dataset.i; renderPerm(); }; el.addEventListener('click', f); el.addEventListener('keydown', (e) => { if (e.key === 'Enter') f(); }); });
  if (permSel == null) { $('#permSide').innerHTML = `<p>Click a line or a box for the functions the role may call there, their selectors and conditions.</p><p class="fine" style="margin-top:8px">Lines are coloured by the main action (deposit blue, swap violet, staking green, claim amber); dashed boxes and faint lines are outside the asset filter.</p>`; return; }
  const p = PERM[permSel], c = COL[p.main], tag = { dep: 'dep', stk: 'stk', clm: 'clm' }[p.main] || '';
  $('#permSide').innerHTML = `<h4><span class="rag" style="background:${c}"></span>${esc(p.n)}${p.addr ? ` <span class="addr">${p.addr}</span>` : ''}</h4>
    <dl class="kv"><dt>Protocol</dt><dd>${esc(p.n)}</dd><dt>Contracts</dt><dd>${p.k}</dd><dt>Chain</dt><dd>Ethereum</dd><dt>Approvals to it</dt><dd>${p.assets.slice(0, 3).join(', ')}</dd><dt>Scope</dt><dd>only the functions below; ${p.fns.length} with conditions on the arguments</dd><dt>Role</dt><dd>MANAGER · modifier <span class="addr">0x0d1e…5eed</span></dd></dl>
    ${p.fns.map((f) => `<div class="fn"><div class="h"><span class="act-tag ${tag}">${p.main === 'swp' ? 'swap' : p.main === 'stk' ? 'stake' : p.main === 'clm' ? 'claim' : 'deposit'}</span><b>${esc(f[0])}</b>${f[2] ? `<code>${f[2]}</code>` : ''}</div><p>${esc(f[3])}</p>${f[1] ? `<code>${esc(f[1])}</code>` : ''}<div class="fine" style="margin-top:4px">Arguments: <b>conditions on the arguments</b> · Send ETH: <b>${f[4].includes('send ETH') ? 'yes' : 'no'}</b> · Delegatecall: <b>no</b></div><div class="cond">${esc(f[4])}</div></div>`).join('')}`;
}
$('#permAsset').addEventListener('input', renderPerm);
$$('[data-pm]').forEach((b) => b.addEventListener('click', () => { permMode = b.dataset.pm; $$('[data-pm]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); renderPerm(); }));

/* ---------------- execution quality ---------------- */
const ORDERS = [
  ['2 Dec', '1,748,323 USDC → syrupUSDC', 1748323, 1555447.1, 1555726.3, 'filled'],
  ['28 Nov', '1,200,000 USDC → WETH', 1200000, 793.42, 793.31, 'filled'],
  ['27 Nov', '4,120 GHO → USDC', 4120, 4117.9, 4118.6, 'filled'],
  ['21 Nov', '650,000 USDS → USDC', 650000, 649870, 649905, 'filled'],
  ['14 Nov', '2,300,000 USDC → RLUSD', 2300000, 2299310, 2299102, 'filled'],
  ['9 Nov', '410 WETH → wstETH', 410, 340.12, null, 'expired'],
  ['3 Nov', '900,000 USDC → GHO', 900000, 900420, 900611, 'filled'],
];
function renderTca() {
  const f = ORDERS.filter((o) => o[4] != null).map((o) => (o[4] / o[3] - 1) * 1e4).sort((a, b) => a - b);
  const med = f[Math.floor(f.length / 2)], worst = f[0];
  $('#tcaCards').innerHTML = card('Orders proposed', ORDERS.length, 'Aggregator orders from the desk, last 90 days') + card('Filled', ORDERS.filter((o) => o[5] === 'filled').length, 'with executed amounts on the order book') + card('Median fill vs quote', `${med >= 0 ? '+' : ''}${med.toFixed(1)}<span class="u">bps</span>`, 'positive is better than quoted', 'kri g') + card('Worst fill vs quote', `${worst.toFixed(1)}<span class="u">bps</span>`, 'inside the 25 bps tier', 'kri g') + card('Expired', ORDERS.filter((o) => o[5] === 'expired').length, 'limit not reached in the validity window', 'kri w');
  $('#tcaTable').innerHTML = `<thead><tr>${th('Proposed')}${th('Order')}${th('Sold', '', 'r')}${th('Quoted', 'Buy amount the aggregator quoted when the order was built.', 'r')}${th('Filled', 'Buy amount actually received.', 'r')}${th('Fill vs quote', 'Basis points; positive is better than quoted.', 'r')}${th('Status')}</tr></thead><tbody>` +
    ORDERS.map(([d, o, s, q, fl, st]) => { const b = fl == null ? null : (fl / q - 1) * 1e4; return `<tr><td class="num">${d}</td><td>${esc(o)}</td><td class="r num">${s.toLocaleString('en-US')}</td><td class="r num">${q.toLocaleString('en-US')}</td><td class="r num">${fl == null ? '–' : fl.toLocaleString('en-US')}</td><td class="r num ${b == null ? '' : b >= 0 ? 'pos' : 'neg'}">${b == null ? '–' : (b >= 0 ? '+' : '') + b.toFixed(1) + ' bps'}</td><td><span class="pill ${st === 'filled' ? 'ok' : 'warn'}">${st}</span></td></tr>`; }).join('') + '</tbody>';
}

/* ---------------- boot ---------------- */
function rerenderCharts() { drawPerfChart(); renderYl($('#perfEth'), 'eth'); renderYl($('#perfUsd'), 'usd'); }
renderHouse(); renderHero(); renderLive(); renderNav(); renderPerf(); renderYl($('#perfEth'), 'eth'); renderYl($('#perfUsd'), 'usd');
renderIncome(); renderComp(); renderCockpit(); renderLadder(); renderLimits(); renderExc(); renderStress(); renderPolicy(); renderDQ(); renderMoved();
renderStrat(); fillManual(); renderMoves(); renderRewards(); renderDesk(); renderQueue(); renderSwap(); renderExec(); renderPerm(); renderTca();
$('#heroSection').dataset.rag = 'g';
const params = new URLSearchParams(location.search), v0 = params.get('view'), target = location.hash.slice(1);
const tv = target && document.getElementById(target)?.closest('.view')?.dataset.view;
setView(v0 || tv || 'holdings', target || null);
})();
