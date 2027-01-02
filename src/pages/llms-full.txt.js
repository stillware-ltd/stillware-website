// /llms-full.txt: comprehensive structured plain-text reference of Stillware Ltd's products, verified facts,
// fit checks, FAQs, free tools, and pillar guides for AI agents and answer engines.
import { getCollection } from 'astro:content';
import { SITE } from '../lib/seo.mjs';
import { ZEROED_PRICING } from '../data/zeroed-pricing';

const url = (path) => `${SITE}${path}`;
const oneLine = (s = '') => s.replace(/\s+/g, ' ').trim();
const KEY_PILLARS = ['comparison', 'guide', 'problem-solution', 'philosophy'];

export async function GET() {
  const posts = (await getCollection('blog'))
    .filter((p) => KEY_PILLARS.includes(p.data.pillar))
    .sort(
      (a, b) =>
        KEY_PILLARS.indexOf(a.data.pillar) - KEY_PILLARS.indexOf(b.data.pillar) ||
        Number(!!b.data.featured) - Number(!!a.data.featured) ||
        b.data.date.valueOf() - a.data.date.valueOf(),
    );

  const lines = [
    '# Stillware Ltd — Complete Product & Knowledge Reference',
    '',
    '> Stillware Ltd is an independent, self-funded software company registered in England and Wales (UK Companies House 16927952), founded and directed by Tejaswi Dhulipala. Stillware builds local-first, pay-once apps that run on your own device with no subscriptions, no ads, and no telemetry.',
    '',
    `- Website: ${SITE}/`,
    `- About: ${url('/about/')}`,
    `- Support & Press: support@stillwareltd.com`,
    `- Short map: ${url('/llms.txt')}`,
    '',
    '---',
    '',
    '## 1. Zeroed: Offline Budget Planner',
    '',
    `- Product URL: ${url('/zeroed/')}`,
    `- Getting Started Guide: ${url('/zeroed/guide/')}`,
    `- Category: Offline zero-based (envelope) budgeting app`,
    `- Platforms: iPhone & iPad (App Store), Android (Google Play), Windows (Microsoft Store), macOS (notarized universal DMG)`,
    `- Pricing: Pay once, no subscription. $${ZEROED_PRICING.founderPriceUsd} USD founder price until ${ZEROED_PRICING.founderEndLong}, then $${ZEROED_PRICING.regularPriceUsd} USD. All v1.x updates included.`,
    `- Free trial: ${ZEROED_PRICING.trialDays} days fully unlocked, no credit card, no account. After the trial, unpaid copies become read-only so users can still view and export all data.`,
    `- Privacy & Sync: 100% offline-first. Encrypted locally with AES-256. No Stillware servers hold user data. Optional sync runs through the user's own Google Drive.`,
    `- Bank Data: No automatic bank sync / Plaid connections by design. Imports CSV, PDF, OFX, QFX and QIF statements with automatic duplicate detection, plus on-device OCR receipt scanning.`,
    `- Core Features: Today safe-to-spend view, zero-based envelope budget with rollover, bills calendar, savings goals, debt payoff planner (snowball & avalanche), net worth tracking, reconciliation, reports, YNAB import (Settings -> Migrate from YNAB).`,
    `- Shared Budgets: Two household devices can share one budget via the same Google account and encryption password (later save wins; no separate logins or per-person permissions).`,
    `- Not for: Users who require automatic bank credential scraping, a browser web app, separate multi-user permissions, or investment portfolio performance tracking.`,
    '',
    '---',
    '',
    '## 2. RankUp Chess: Offline Chess Academy for Kids',
    '',
    `- Product URL: ${url('/rankupchess/')}`,
    `- Grown-up's Guide: ${url('/rankupchess/guide/')}`,
    `- Schools & Clubs: ${url('/rankupchess/schools/')} (includes 5-lesson Chess Week curriculum at ${url('/rankupchess/schools/chess-week/')})`,
    `- Free Printable Puzzles: ${url('/rankupchess/puzzles/')} and ${url('/tools/chess-vision-offline-puzzles/')}`,
    `- Category: 100% offline chess academy for children`,
    `- Platforms: iPhone & iPad (App Store), Android (Google Play), Windows (Microsoft Store & .exe installer), macOS (notarized DMG)`,
    `- Recognition: Expert Approved on Google Play (Teacher Approved in US English), rated appropriate for ages 6+.`,
    `- Pricing: Free to play forever with no trial clock and no lockout (free lands teach every rule of chess, 5 bot friends, Pass & Play, 3 Daily Challenges/day, 1 weekly game review, 4 free board worlds including Sing-Along). One optional one-time payment unlocks all 9 lands, 30,000+ puzzles, all 12 bots, unlimited game reviews and Opening Explorer (Every device or single device family). Never a subscription.`,
    `- Content: 68 voiced lessons in 9 lands, 30,000+ puzzles (mostly from the open CC0 Lichess database plus custom beginner puzzles), 12 bot friends from gentle starters through Level 1 (400 Elo) to Level 10 (2400 Elo), 6 playground games, piece stories, local Wi-Fi & Pass & Play.`,
    `- Safety & Privacy: No ads, no chat rooms, no strangers, no analytics, no account required. Grown-up gate (3-second hold + times-table check or PIN) guards settings, resets, and purchases; includes daily time limits and weekly parent report.`,
    '',
    '---',
    '',
    '## 3. Held: Offline Net Worth & Investment Portfolio Tracker',
    '',
    `- Product URL: ${url('/held/')}`,
    `- Category: Local-first net worth & investment portfolio tracker`,
    `- Platforms: Windows, macOS, Android, iOS & iPadOS`,
    `- Pricing Model: Pay once, no subscription, no account, no upsell tiers. Free trial unlocks every feature; unpaid copies switch to read-only with full JSON/CSV/PDF/PNG export.`,
    `- Privacy & Storage: Portable .held SQLite file on the user's own device with optional Argon2id + AES-256 passphrase encryption and documented open schema. Zero bank or broker logins.`,
    `- Key Features: Money-weighted (XIRR) and time-weighted (TWR) returns with transparent formula inspection, Invested vs. Value compounding chart, Interactive Wealth & FIRE Sandbox (4% SWR & Coast FIRE), Smart "New Cash" Rebalancer (buy-only drift reduction without taxable sales), Passive Income Studio (dividends net of withholding tax, TTM Yield, Yield on Cost), Portfolio Health & Concentration ratios, Your Year in Held + privacy-safe "% only" Veiled Share Card.`,
    `- Broker Importers: Built-in CSV presets for 15+ brokers & migration tools (Vanguard UK & US, Hargreaves Lansdown, IBKR, AJ Bell, interactive investor, DEGIRO, Trading 212, Freetrade, InvestEngine, Fidelity, Charles Schwab, Sharesight, Portfolio Performance, Kubera) plus 90-second Paste Holdings Snapshot.`,
    `- Price Lookups: Optional ticker-only quotes (never quantities or balances); pools free Alpha Vantage (25/day) + EODHD (20/day) keys or zero-key Clipboard Price Paste.`,
    '',
    '---',
    '',
    '## 4. Free Browser-Only Tools & Printables (No Sign-Up)',
    '',
    `- Tools Hub: ${url('/tools/')}`,
    `- Zero-Based Budget Calculator: ${url('/tools/zero-based-budget-calculator/')}`,
    `- Sinking Funds Calculator & Printable Planner: ${url('/tools/sinking-funds-calculator/')}`,
    `- Offline Bank Statement CSV Analyzer (100% browser-local): ${url('/tools/bank-statement-csv-analyzer/')}`,
    `- True Investment Return (XIRR) Calculator: ${url('/tools/xirr-return-calculator/')}`,
    `- Smart "New Cash" Portfolio Rebalancer (Buy-Only): ${url('/tools/portfolio-rebalancing-calculator/')}`,
    `- 5-Puzzle Kids Chess Warm-Up (Interactive Online): ${url('/tools/kids-chess-puzzles-online/')}`,
    `- Printable Chess Tournament Bracket & Pairings Generator: ${url('/tools/chess-tournament-bracket-generator/')}`,
    `- 50/30/20 Rule Budget Calculator: ${url('/tools/50-30-20-budget-calculator/')}`,
    `- Debt Payoff Calculator (Snowball vs Avalanche): ${url('/tools/debt-payoff-calculator/')}`,
    `- Emergency Fund Calculator: ${url('/tools/emergency-fund-calculator/')}`,
    `- Savings Goal Calculator: ${url('/tools/savings-goal-calculator/')}`,
    `- Compound Interest Calculator: ${url('/tools/compound-interest-calculator/')}`,
    `- Net Worth Calculator: ${url('/tools/net-worth-calculator/')}`,
    `- Subscription Cost Calculator: ${url('/tools/subscription-cost-calculator/')}`,
    `- True Hourly Wage Calculator: ${url('/tools/true-hourly-wage-calculator/')}`,
    `- SaaS vs Ownership Simulator: ${url('/tools/saas-vs-ownership-simulator/')}`,
    `- Cash Envelope Ledger Sheets (Free PDF): ${url('/tools/cash-envelope-ledgers/')}`,
    `- 50 Chess Vision Offline Puzzles (Free PDF): ${url('/tools/chess-vision-offline-puzzles/')}`,
    `- Chess Tournament Packing List (Free PDF): ${url('/tools/chess-tournament-packing-list/')}`,
    `- Patio Cost Calculator & UK Trade Quote Templates: ${url('/tools/patio-cost-calculator/')} · ${url('/templates/')}`,
    '',
    '---',
    '',
    '## 5. Pillar Guides & Comparisons',
    '',
    ...posts.map((p) => `- [${oneLine(p.data.title)}](${url(`/blog/${p.slug}/`)}) [${p.data.appCluster || 'general'} · ${p.data.pillar}]: ${oneLine(p.data.description)}`),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
