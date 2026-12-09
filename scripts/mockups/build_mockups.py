"""Builds the Bespoke Funds Dashboard mockups in public/previews/.

These are illustrative screens for a fictional "Example Treasury" with sample
figures. They show what each part of the dashboard delivers; they are not
screenshots and carry no client data. Run: python scripts/mockups/build_mockups.py
"""
from pathlib import Path
from html import escape

OUT = Path(__file__).resolve().parents[2] / "public" / "previews"

BG, SIDE, CARD, LINE, LINE2 = "#0a0f1e", "#0c1225", "#111831", "#222c4b", "#1b2442"
TEXT, SOFT, MUTED = "#eef1fa", "#c9cfe0", "#7f89a8"
CORAL, GREEN, AMBER, RED, BLUE = "#ff8463", "#5fd3a0", "#e7c27a", "#ff6b7a", "#8ea2ff"

STYLE = f"""<style>
.m{{font:500 13px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.08em;fill:{MUTED}}}
.ms{{font:400 14px 'JetBrains Mono',ui-monospace,monospace;fill:{SOFT}}}
.l{{font:500 15px 'Inter','Segoe UI',sans-serif;fill:{SOFT}}}
.lb{{font:600 15px 'Inter','Segoe UI',sans-serif;fill:{TEXT}}}
.s{{font:400 13px 'Inter','Segoe UI',sans-serif;fill:{MUTED}}}
.n{{font:700 30px 'Sora','Segoe UI',sans-serif;fill:{TEXT};letter-spacing:-.02em}}
.nm{{font:700 20px 'Sora','Segoe UI',sans-serif;fill:{TEXT};letter-spacing:-.01em}}
.h{{font:700 28px 'Sora','Segoe UI',sans-serif;fill:{TEXT};letter-spacing:-.02em}}
.card{{fill:{CARD};stroke:{LINE};stroke-width:1.5}}
</style>"""

NAV = ["Holdings", "Policy checks", "Performance", "Risk cockpit", "Liquidity ladder", "Stress tests",
       "Rebalancing", "Transaction builder", "Safe queue", "Permissions map", "Executed", "Firm-wide"]


def t(x, y, s, cls="l", fill=None, anchor=None, weight=None):
    a = f' fill="{fill}"' if fill else ""
    a += f' text-anchor="{anchor}"' if anchor else ""
    a += f' font-weight="{weight}"' if weight else ""
    return f'<text x="{x}" y="{y}" class="{cls}"{a}>{escape(s)}</text>'


def card(x, y, w, h, title=None):
    out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" class="card"/>'
    if title:
        out += t(x + 22, y + 34, title.upper(), "m")
    return out


def pill(x, y, label, color, w=None):
    w = w or (len(label) * 8.4 + 26)
    return (f'<rect x="{x}" y="{y}" width="{w}" height="26" rx="13" fill="{color}22" stroke="{color}55"/>'
            + t(x + w / 2, y + 18, label, "m", color, "middle"))


def bar(x, y, w, frac, color, h=10):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h/2}" fill="{LINE}"/>'
            f'<rect x="{x}" y="{y}" width="{w*frac:.0f}" height="{h}" rx="{h/2}" fill="{color}"/>')


def button(x, y, label, primary=False, w=None):
    w = w or len(label) * 8.6 + 36
    if primary:
        return (f'<rect x="{x}" y="{y}" width="{w}" height="38" rx="19" fill="{CORAL}"/>'
                + t(x + w / 2, y + 24, label, "lb", "#2a0d04", "middle"))
    return (f'<rect x="{x}" y="{y}" width="{w}" height="38" rx="19" fill="none" stroke="#2a3558"/>'
            + t(x + w / 2, y + 24, label, "l", None, "middle"))


def frame(active, title, subtitle, body, desc):
    side = [f'<rect width="230" height="900" fill="{SIDE}"/><path d="M230 0V900" stroke="{LINE2}"/>',
            f'<circle cx="42" cy="50" r="11" fill="{CORAL}"/>', t(62, 56, "Funds dashboard", "lb")]
    for i, name in enumerate(NAV):
        y = 108 + i * 44
        if name == active:
            side.append(f'<rect x="16" y="{y}" width="198" height="36" rx="10" fill="#1b2445"/>')
            side.append(f'<rect x="16" y="{y + 8}" width="3" height="20" rx="2" fill="{CORAL}"/>')
        side.append(t(36, y + 24, name, "l", TEXT if name == active else None))
    side.append(card(16, 810, 198, 64))
    side.append(t(34, 836, "CLIENT", "m"))
    side.append(t(34, 860, "Example Treasury  ▾", "lb"))
    head = [t(270, 62, subtitle.upper(), "m"), t(270, 100, title, "h"),
            pill(1090, 74, "SNAPSHOT 09:00 UTC", GREEN, 190), button(1296, 68, "Refresh", True, 104)]
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" role="img" aria-labelledby="t d">'
            f'<title id="t">{escape(title)} (illustrative mockup)</title><desc id="d">{escape(desc)}</desc>'
            f'<defs>{STYLE}<linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{CORAL}" stop-opacity=".32"/>'
            f'<stop offset="1" stop-color="{CORAL}" stop-opacity="0"/></linearGradient></defs>'
            f'<rect width="1440" height="900" fill="{BG}"/>' + "".join(side) + "".join(head) + body + "</svg>")


def overview():
    b = []
    kpis = [("NAV · reconciled 3 ways", "$48.2m", "Accounting = Safe = Etherscan", GREEN),
            ("Yield, 7-day basis", "4.12%", "Benchmark 3.61% · +51 bps", CORAL),
            ("Policy checks", "11 / 12", "1 on watch · 0 breaches", AMBER),
            ("Cash within 7 days", "82%", "Floor 3-year runway met", GREEN)]
    for i, (lab, val, sub, col) in enumerate(kpis):
        x = 270 + i * 285
        b += [card(x, 130, 270, 124), t(x + 22, 164, lab.upper(), "m"), t(x + 22, 208, val, "n"),
              f'<circle cx="{x + 248}" cy="159" r="5" fill="{col}"/>', t(x + 22, 236, sub, "s")]
    # performance
    b.append(card(270, 276, 720, 330, "Performance · time-weighted vs benchmark"))
    for gy, lab in [(360, "+6%"), (430, "+4%"), (500, "+2%"), (570, "0%")]:
        b += [f'<path d="M330 {gy}H966" stroke="{LINE2}"/>', t(318, gy + 4, lab, "s", None, "end")]
    port = "M332 566 C380 552 420 548 470 528 S560 506 610 492 S700 470 750 446 S850 420 890 396 S950 378 966 368"
    bench = "M332 568 C400 560 450 556 500 544 S590 528 640 520 S730 504 790 488 S880 470 920 460 S955 452 966 448"
    b += [f'<path d="{port} V570 H332 Z" fill="url(#area)"/>', f'<path d="{port}" fill="none" stroke="{CORAL}" stroke-width="3"/>',
          f'<path d="{bench}" fill="none" stroke="{MUTED}" stroke-width="2.5" stroke-dasharray="8 7"/>',
          f'<circle cx="652" cy="306" r="5" fill="{CORAL}"/>', t(664, 311, "Portfolio  +5.9% YTD", "s"),
          f'<circle cx="824" cy="306" r="5" fill="{MUTED}"/>', t(836, 311, "Benchmark  +4.4%", "s")]
    for i, (lab, val) in enumerate([("Excess", "+1.5%"), ("Tracking error", "0.8%"), ("Max drawdown", "-2.1%"), ("Info ratio", "1.9")]):
        b += [t(332 + i * 160, 594, lab, "s"), t(332 + i * 160 + 104, 594, val, "lb")]
    # limits
    b.append(card(1010, 276, 390, 330, "Limits and headroom"))
    rows = [("Single protocol", "24% / 30%", .80, GREEN), ("Pool share (largest)", "13% / 20%", .65, GREEN),
            ("Stablecoin floor", "112% of floor", .92, GREEN), ("Asset concentration", "HHI 0.21", .74, AMBER),
            ("1-day ETH VaR (95%)", "$0.71m", .38, GREEN)]
    for i, (lab, val, f, col) in enumerate(rows):
        y = 340 + i * 52
        b += [t(1032, y, lab, "l"), t(1378, y, val, "lb", None, "end"), bar(1032, y + 12, 346, f, col)]
    # moves
    b.append(card(270, 626, 1130, 230, "Permitted moves · within on-chain Roles"))
    cols = [("FROM", 292), ("TO", 520), ("SIZE", 770), ("NET PICKUP", 880), ("POLICY", 1040), ("", 1200)]
    b += [t(x, 692, c, "m") for c, x in cols]
    moves = [("USDC · Aave v3", "USDC · Morpho vault", "$2.0m", "+0.62%", "IN ROLES"),
             ("ETH · idle", "wstETH · Lido", "$1.2m", "+2.71%", "IN ROLES"),
             ("DAI · Spark", "USDS · Sky savings", "$0.8m", "+0.35%", "IN ROLES")]
    for i, (a, c, s, p, pol) in enumerate(moves):
        y = 734 + i * 40
        b += [f'<path d="M292 {y - 22}H1378" stroke="{LINE2}"/>', t(292, y, a, "lb"), t(490, y, "→", "l"),
              t(520, y, c, "lb"), t(770, y, s, "ms"), t(880, y, p, "ms", GREEN), pill(1040, y - 18, pol, GREEN, 104),
              button(1200, y - 24, "Build & simulate", False, 166)]
    return frame("Holdings", "Treasury overview", "Example Treasury · all chains", "".join(b),
                 "Illustrative mockup with sample data for a fictional treasury: reconciled NAV, yield against benchmark, "
                 "policy checks, liquidity, a performance chart against the benchmark, limits and headroom, and permitted moves.")


def builder():
    b = [card(270, 130, 540, 726, "Order")]
    b += [t(292, 200, "Move $2,000,000 USDC", "nm"), t(292, 232, "from Aave v3  →  Morpho USDC vault", "l"),
          t(292, 262, "Safe: Example Treasury · Ethereum · role MANAGER", "s")]
    b.append(t(292, 316, "PRE-TRADE CHECK · LIMITS WITH THE ORDER APPLIED", "m"))
    checks = [("Venue permitted by on-chain Roles", "yes", GREEN), ("Protocol share after", "18% / 30%", GREEN),
              ("Pool share after", "6.1% / 20%", GREEN), ("Rate after dilution", "4.71% → 4.66%", GREEN),
              ("Stablecoins vs floor", "112% → 112%", GREEN), ("Exit wait at destination", "instant", GREEN)]
    for i, (lab, val, col) in enumerate(checks):
        y = 356 + i * 46
        b += [f'<circle cx="300" cy="{y - 5}" r="7" fill="{col}"/>', t(318, y, lab, "l"), t(788, y, val, "lb", None, "end"),
              f'<path d="M292 {y + 18}H788" stroke="{LINE2}"/>']
    b += [t(292, 660, "PROPOSER BOT · SAME ENGINE AS THE TELEGRAM FLOW", "m"),
          f'<rect x="292" y="676" width="496" height="104" rx="10" fill="{BG}" stroke="{LINE}"/>',
          t(310, 704, "> plan move 2000000 USDC aave_v3 -> morpho_usdc", "ms"),
          t(310, 730, "  parsed · permission engine: allowed (3 calls)", "ms", GREEN),
          t(310, 756, "  builder: MultiSend via Roles modifier", "ms")]
    b += [button(292, 800, "Plan only", False, 130), button(434, 800, "Propose to Safe", True, 170)]
    # right: bundle + simulation
    b.append(card(830, 130, 570, 350, "Bundle · 3 calls through Zodiac Roles"))
    calls = [("1", "Aave v3 Pool", "withdraw(USDC, 2,000,000, Safe)"), ("2", "USDC", "approve(Morpho vault, 2,000,000)"),
             ("3", "Morpho USDC vault", "deposit(2,000,000, Safe)")]
    for i, (n, tgt, fn) in enumerate(calls):
        y = 190 + i * 88
        b += [f'<rect x="852" y="{y}" width="526" height="72" rx="10" fill="{BG}" stroke="{LINE}"/>',
              t(872, y + 30, n, "m", CORAL), t(900, y + 30, tgt, "lb"), t(900, y + 54, fn, "ms"),
              pill(1270, y + 22, "IN ROLES", GREEN, 92)]
    b.append(card(830, 500, 570, 356, "Tenderly simulation"))
    b += [pill(852, 550, "SUCCESS · GAS 412,880", GREEN, 220), t(852, 618, "ASSET MOVEMENTS FOR THE SAFE", "m")]
    mv = [("aEthUSDC", "-2,000,000.00", RED), ("USDC (transit)", "0.00", MUTED), ("Morpho USDC shares", "+1,941,207.33", GREEN)]
    for i, (a, v, col) in enumerate(mv):
        y = 656 + i * 40
        b += [t(852, y, a, "l"), t(1378, y, v, "ms", col, "end"), f'<path d="M852 {y + 16}H1378" stroke="{LINE2}"/>']
    b += [t(852, 800, "No transfer leaves the Safe · no new approvals left open", "l", GREEN),
          t(852, 828, "Pre-trade record stored with the proposal", "s")]
    return frame("Transaction builder", "Rebalance: build, check and propose", "Rebalancing engine → proposer bot", "".join(b),
                 "Illustrative mockup with sample data: a rebalancing move checked against limits, built by the proposer bot "
                 "as three calls through the Roles modifier, simulated, and proposed to the Safe.")


def review():
    b = [card(270, 130, 470, 726, "Safe queue · 4 pending")]
    q = [("#214", "Rebalance USDC Aave → Morpho", "Dashboard", "1 / 3", GREEN, True),
         ("#215", "Swap 300 ETH → USDC (CoW)", "Proposer bot", "0 / 3", GREEN, False),
         ("#216", "Claim rewards · 3 venues", "Proposer bot", "0 / 3", GREEN, False),
         ("#217", "Roles update · add venue", "Governance", "0 / 3", AMBER, False)]
    for i, (n, name, src, sig, col, sel) in enumerate(q):
        y = 172 + i * 108
        b.append(f'<rect x="288" y="{y}" width="434" height="92" rx="12" fill="{"#1b2445" if sel else BG}" stroke="{CORAL if sel else LINE}"/>')
        b += [t(306, y + 30, n, "m", CORAL), t(360, y + 30, name, "lb"), t(306, y + 58, f"{src} · signatures {sig}", "s"),
              pill(306, y + 66 - 4, "SIMULATED", col, 104) if False else "",
              f'<circle cx="700" cy="{y + 26}" r="6" fill="{col}"/>']
    b += [t(288, 640, "EVERY TRANSACTION IS NAMED BY WHAT IT DOES,", "m"), t(288, 662, "DECODED AND SIMULATED BEFORE SIGNING", "m")]
    b.append(card(760, 130, 640, 470, "Review · nonce #214"))
    tree = [(0, "Safe.execTransaction", "manager Safe"), (1, "Roles.execTransactionWithRole", "role MANAGER"),
            (2, "MultiSend · 3 calls", "delegatecall"), (3, "Pool.withdraw  USDC 2,000,000", "Aave v3"),
            (3, "USDC.approve  2,000,000", "Morpho vault"), (3, "Vault.deposit  2,000,000", "Morpho vault")]
    for i, (lvl, fn, note) in enumerate(tree):
        y = 196 + i * 42
        x = 784 + lvl * 26
        b += [f'<path d="M{x - 12} {y - 18}V{y - 5}H{x - 4}" stroke="#3a4670" fill="none"/>' if lvl else "",
              t(x, y, fn, "ms", TEXT), t(1378, y, note, "s", None, "end")]
    b.append(t(784, 470, "CHECKS", "m"))
    flags = [("All targets inside the Roles permissions", GREEN), ("No value leaves the Safe", GREEN),
             ("Approval is spent in the same bundle", GREEN), ("Matches the stored pre-trade record", GREEN)]
    for i, (f, col) in enumerate(flags):
        y = 500 + i * 26
        b += [f'<circle cx="790" cy="{y - 5}" r="5" fill="{col}"/>', t(804, y, f, "l")]
    b.append(card(760, 620, 640, 236, "Signatures and execution"))
    for i, (who, st, col) in enumerate([("Signer 1", "signed", GREEN), ("Signer 2", "pending", AMBER), ("Signer 3", "pending", AMBER)]):
        y = 690 + i * 36
        b += [f'<circle cx="790" cy="{y - 5}" r="10" fill="#1b2445" stroke="{col}"/>', t(810, y, who, "l"), t(1000, y, st, "ms", col)]
    b += [button(1140, 676, "Re-simulate", False, 140), button(1140, 724, "Sign", True, 140), button(1140, 772, "Execute", False, 140)]
    return frame("Safe queue", "Security review before signing", "Safe queue · decode, simulate, sign", "".join(b),
                 "Illustrative mockup with sample data: the Safe queue with each transaction named by what it does, the selected "
                 "transaction decoded into its nested calls, security checks, and signature status.")


def risk():
    b = [card(270, 130, 560, 360, "Liquidity ladder · how fast the book turns to cash")]
    buckets = [("T+0", 61, "$29.4m"), ("T+1–7", 21, "$10.1m"), ("T+7–30", 14, "$6.7m"), ("In transit", 4, "$2.0m")]
    for i, (lab, pct, usd) in enumerate(buckets):
        x = 310 + i * 128
        h = pct * 3.4
        b += [f'<rect x="{x}" y="{440 - h:.0f}" width="84" height="{h:.0f}" rx="8" fill="{CORAL if i == 0 else "#3a4670"}"/>',
              t(x + 42, 468, lab, "m", None, "middle"), t(x + 42, 430 - h, f"{pct}%", "lb", None, "middle"),
              t(x + 42, 410 - h, usd, "s", None, "middle")]
    b.append(card(850, 130, 550, 360, "Risk cockpit"))
    cock = [("Mandate floor", "met · 112%", GREEN), ("Time to 50% liquidity", "same day", GREEN),
            ("Top-3 protocols", "58% of NAV", AMBER), ("Worst exit coverage", "4.2× position", GREEN),
            ("Unrated exposure", "0%", GREEN), ("Open early warnings", "1 · guardian queue", AMBER)]
    for i, (lab, val, col) in enumerate(cock):
        y = 190 + i * 46
        b += [f'<circle cx="878" cy="{y - 5}" r="6" fill="{col}"/>', t(896, y, lab, "l"), t(1378, y, val, "lb", None, "end"),
              f'<path d="M872 {y + 16}H1378" stroke="{LINE2}"/>']
    b.append(card(270, 510, 1130, 346, "Stress tests · the book after a shock"))
    heads = [("SCENARIO", 292), ("NAV AFTER", 700), ("CHANGE", 860), ("LIMIT THAT MOVES", 1010)]
    b += [t(x, 576, h, "m") for h, x in heads]
    rows = [("ETH −30%", "$42.1m", "−12.7%", "Stablecoin share 58% → 66%", AMBER),
            ("USDC −3% on Circle-dependent venues", "$47.4m", "−1.6%", "none", GREEN),
            ("Largest venue frozen for 30 days", "$48.2m", "liquidity −24%", "T+7 cash 82% → 58%", AMBER),
            ("Stablecoin rates −100 bps", "$48.2m", "yield −0.58%", "excess vs benchmark → −7 bps", AMBER)]
    for i, (sc, nav, ch, lim, col) in enumerate(rows):
        y = 622 + i * 54
        b += [f'<path d="M292 {y - 28}H1378" stroke="{LINE2}"/>', t(292, y, sc, "lb"), t(700, y, nav, "ms"),
              t(860, y, ch, "ms", RED if "−" in ch else SOFT), f'<circle cx="1016" cy="{y - 5}" r="5" fill="{col}"/>',
              t(1030, y, lim, "l")]
    return frame("Risk cockpit", "Risk: liquidity, cockpit and stress", "Balance sheet · risk side", "".join(b),
                 "Illustrative mockup with sample data: a liquidity ladder, the risk cockpit, and stress tests showing NAV after "
                 "each shock and which limit would move.")


if __name__ == "__main__":
    for name, fn in [("bespoke-funds-dashboard", overview), ("bespoke-builder", builder),
                     ("bespoke-review", review), ("bespoke-risk", risk)]:
        (OUT / f"{name}.svg").write_text(fn(), encoding="utf-8")
        print("wrote", name)
