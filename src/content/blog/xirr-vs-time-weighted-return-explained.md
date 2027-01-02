---
title: "XIRR vs Time-Weighted Return (TWR): Which Should Investors Track?"
seoTitle: "XIRR vs Time-Weighted Return (TWR) Explained"
date: 2027-01-02
updated: 2027-01-02
description: "Money-weighted return (XIRR) vs time-weighted return (TWR) explained with real worked examples: why broker percentages mislead & how to calculate both."
author: "Stillware Team"
tags: ["Investing", "Portfolio Tracking", "Guide"]
pillar: "guide"
appCluster: "held"
primaryKeyword: "xirr vs time weighted return"
wordCount: 1460
relatedSlugs: ["portfolio-tracker-sharesight-kubera-portfolio-performance-compared", "best-offline-net-worth-and-portfolio-tracker-no-bank-login", "sharesight-alternatives-no-subscription"]
heroImage: "/blog/images/xirr-vs-time-weighted-return-explained/hero.webp"
---

**The short answer:** **Money-Weighted Return (XIRR)** measures *your personal wealth experience* — including the exact dates and sizes of your deposits and withdrawals. **Time-Weighted Return (TWR)** strips out the timing of your cash flows so you can measure *how well the underlying investments performed* against a benchmark like the S&P 500 or FTSE Global All Cap. Serious self-directed investors track **both**, because simple broker percentages (`Profit ÷ Total Invested`) can be off by 5% to 15% a year whenever you add or withdraw money.

## Why your broker's headline percentage is usually misleading

![A calm desk with a notebook showing hand-drawn upward compound curves, a brass ruler, and a laptop in soft morning light](/blog/images/xirr-vs-time-weighted-return-explained/hero.webp)

Most retail broker dashboards display a single simple-return percentage: `(Current Value − Total Deposited) ÷ Total Deposited`. That formula works only if you deposited one lump sum on Day 1 and never added another penny.

The moment you drip-feed monthly into an ISA, SIPP, 401(k), or taxable ETF portfolio — or deposit a large annual bonus — simple return breaks completely.

### A real worked example (verified to the penny)

Suppose you invest **£1,000** into a global index ETF on **1 January 2025**:

1. Over the first 11 months (to **1 December 2025**), the fund grows **+10.00%**, lifting your £1,000 to **£1,100**.
2. On **1 December 2025**, you deposit a **£10,000** year-end bonus. Your portfolio is now **£11,100**.
3. During December, the fund rises another **+0.90%** (+£100), ending **1 January 2026** at **£11,200**.

Look at the three completely different numbers describing the *exact same account*:

| Metric | Formula / Method | Result | What It Actually Tells You |
|---|---|---|---|
| **Simple Return** (most brokers) | `£200 profit ÷ £11,000 total deposited` | **+1.82%** | Misleading — treats your December £10,000 as if it sat invested all year |
| **Time-Weighted Return (TWR)** | `(1.10 × 1.009009) − 1` | **+10.99%** | True performance of the ETF itself (comparable to an index benchmark) |
| **Money-Weighted Return (XIRR)** | Exact ACT/365 IRR across dated cashflows | **+11.05%/yr** | True annualized compounding rate earned on every pound for the exact days it was invested |

Now flip December: suppose the market **fell −5%** in December instead of rising, turning your £11,100 into **£10,545**.
- **TWR** is still **+4.50%** (`1.10 × 0.95 − 1`) — the ETF actually finished the year up!
- **Your personal profit** is **−£455** (a negative XIRR), because 91% of your cash arrived right before the December drop.

That contrast is the entire reason both numbers matter: **TWR grades your asset selection; XIRR grades your real-world wealth outcome.**

## Calculate your own XIRR in 30 seconds (no upload)

You do not need to build fragile Excel sheets to check your real return. Enter your deposit dates and current balance in our free browser-only [True Investment Return (XIRR) Calculator](/tools/xirr-return-calculator/) — nothing is uploaded anywhere. If you are deciding where to put this month's contribution without selling existing holdings, try our [Smart "New Cash" Portfolio Rebalancer](/tools/portfolio-rebalancing-calculator/) too.

## How to track both metrics across multiple brokers without subscriptions

When your investments are split across Vanguard, Hargreaves Lansdown, Trading 212, AJ Bell, Interactive Brokers, Fidelity or Schwab, no single broker can see your whole picture — and manually pasting multi-currency dividends, splits and partial sales into spreadsheets eventually breaks.

We built [Held](/held/) to solve this cleanly:
- **Both XIRR and TWR per holding, per account, and across your entire net worth**, with transparent tap-to-inspect formulas showing every transaction behind the figure.
- **15+ built-in broker CSV importers** (plus 90-second clipboard holdings paste) with **zero bank or broker logins**.
- **One portable `.held` file on your own device**, optionally sealed with Argon2id + AES-256 encryption, sold once with no subscription.

## Frequently asked questions

**What is the difference between XIRR and CAGR?**
CAGR (Compound Annual Growth Rate) assumes a single lump sum invested at the start with zero contributions or withdrawals in between. XIRR generalizes CAGR to handle any number of irregular deposits and withdrawals on exact calendar dates.

**Why can XIRR be negative even when my fund's TWR is positive?**
If you held a small balance during a market rally and deposited a much larger amount right before a pullback, the fund itself had a positive Time-Weighted Return, while your personal Money-Weighted Return (XIRR) is negative because most of your pounds experienced the drop.

**Which metric do professional fund managers report?**
Fund managers report Time-Weighted Return (TWR) because they do not control when outside clients add or withdraw money. Individual investors should check TWR to compare against an index, and XIRR to track their personal financial plan.

**Can I calculate XIRR across multiple currencies like GBP and USD?**
Yes — convert each deposit, withdrawal, and the final valuation into your base currency using the exchange rate on each transaction's date before solving for XIRR. Held automates multi-currency FX conversion locally on your device.
