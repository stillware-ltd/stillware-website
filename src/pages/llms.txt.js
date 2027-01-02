// /llms.txt: a short plain-text map of the site for AI agents and answer engines (https://llmstxt.org).
// Generated at build time, so new articles appear on their own. SEO strategy P4.2 (2026-10-07).
//
// The Apps facts below are the single facts list (SEO_STRATEGY.md section 5.4), worded as /zeroed/, /rankupchess/ and
// /about/ state them. If a fact changes, change it on the app page first, then here.
// Output is text/plain, so it is not an HTML page and verify-links (which scans dist/**/*.html) does not read it.
import { getCollection } from 'astro:content';
import { SITE } from '../lib/seo.mjs';

const url = (path) => `${SITE}${path}`;
const oneLine = (s = '') => s.replace(/\s+/g, ' ').trim();
const link = (title, path, note) => `- [${title}](${url(path)})${note ? `: ${oneLine(note)}` : ''}`;

// Hubs that exist as pages today. /budgeting/ is listed as soon as its page exists (it arrives in a separate branch),
// so llms.txt never points at a page that is not built.
const hasBudgetingHub = Object.keys(
  import.meta.glob(['../pages/budgeting/index.astro', '../pages/budgeting.astro']),
).length > 0;

// Key articles: the pillars that answer a question on their own (comparisons, problem-solution pieces, guides,
// philosophy). Daily puzzles and Shorts worked examples are reached through the hubs, not listed one by one.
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
    '# Stillware Ltd',
    '',
    '> Stillware Ltd is an independent UK company (Companies House 16927952) that makes pay-once, privacy-first apps that run on your own device: Zeroed (an offline zero-based budgeting app), RankUp Chess (an offline chess academy for kids), and Held (an offline net worth and investment portfolio tracker). Its website also publishes free browser-only calculators, guides to budgeting without a subscription, printable chess packs, and checkmate-pattern guides.',
    '',
    '## Apps',
    '',
    link(
      'Zeroed: Offline Budget Planner',
      '/zeroed/',
      'Offline zero-based (envelope) budgeting app for iPhone and iPad (iOS and iPadOS), Android (Google Play), Windows (Microsoft Store) and macOS. Pay once, no subscription. Data is AES-256 encrypted on your device, with no account and no bank sync (it imports CSV, PDF, OFX, QFX and QIF statements). 34-day free trial with no credit card; $19.99 founder price until 14 February 2027, then $39.99, with all 1.x updates included.',
    ),
    link(
      'RankUp Chess',
      '/rankupchess/',
      'Offline chess academy for kids: 68 voiced lessons, 30,000+ puzzles and 12 bot friends (400 to 2400 Elo). Expert Approved on Google Play (Teacher Approved in US English), rated appropriate for ages 6+. Free to play forever; one optional one-time payment unlocks the complete academy. No ads, no chat, no subscription, no data harvesting. Runs on iPhone, iPad, Android, Windows and macOS.',
    ),
    link(
      'Held: Offline Net Worth & Portfolio Tracker',
      '/held/',
      'Local-first net worth and investment portfolio tracker that calculates true money-weighted (XIRR) and time-weighted (TWR) returns across every account. Includes an interactive Wealth & FIRE Sandbox, Smart New-Cash Rebalancer, Passive Income Studio, Veiled Share Card, and built-in CSV presets for 15+ brokers (Vanguard UK & US, Hargreaves Lansdown, IBKR, AJ Bell, interactive investor, DEGIRO, Trading 212, Freetrade, InvestEngine, Fidelity, Schwab). No bank logins, no subscription; portable Argon2id + AES-256 encrypted .held SQLite file.',
    ),
    link('All Stillware apps', '/apps/', 'Overview of Zeroed, RankUp Chess and Held.'),
    link('About Stillware Ltd', '/about/', 'Who is behind the apps: the company, the founder (Tejaswi Dhulipala) and how Stillware works.'),
    '',
    '## Guides & Free Resources',
    '',
    link("A grown-up's guide to RankUp Chess", '/rankupchess/guide/', 'How to use RankUp Chess: where to start, where everything is, what grown-ups control and what is free. Also a printable 4-page PDF.'),
    link('Getting started with Zeroed', '/zeroed/guide/', 'How to use Zeroed: set up in four steps, the five tabs, logging and importing spending, keeping the budget safe. Also a printable 4-page PDF.'),
    link('Blog', '/blog/', 'Guides on budgeting without a subscription, private offline apps, investing trackers, and daily chess puzzles.'),
    link('Free budget calculators and printables', '/tools/', 'Debt payoff, zero-based budget, 50/30/20, emergency fund, savings goal, net worth, cash envelope ledgers and printable chess puzzles. No sign-up.'),
    link('Grown-up vs Child Chess Puzzles (Free PDFs)', '/rankupchess/puzzles/', 'Free printable chess puzzle race sheets for kids and grown-ups, with plain-English answers.'),
    link('RankUp Chess for Schools & Clubs', '/rankupchess/schools/', 'Free chess app and privacy pack for primary schools and junior chess clubs, plus the 5-lesson Chess Week curriculum.'),
    link('Checkmate patterns in chess', '/chess/checkmate-patterns/', 'Plain-English definitions of 13 named checkmate patterns, with board diagrams and worked puzzles.'),
    ...(hasBudgetingHub ? [link('Budgeting guides', '/budgeting/', 'The budgeting guides, calculators and worked examples, grouped by theme.')] : []),
    link('Free UK trades quote templates', '/templates/', 'Free Excel and PDF quote templates for UK landscapers and fencers, plus the patio cost calculator.'),
    link('Zeroed videos', '/videos/zeroed/', 'Envelope budgeting videos and Shorts, playable on the page.'),
    link('RankUp Chess videos', '/videos/rankupchess/', 'Daily chess puzzles from beginner to master, one Short each, explained move by move.'),
    link('Stillware newsletter', '/newsletter/', 'At most monthly updates on new releases, free printables, and dates that matter. No tracking pixels.'),
    '',
    '## Key articles',
    '',
    ...posts.map((p) => link(p.data.title, `/blog/${p.slug}/`, p.data.description)),
    '',
    '## Company',
    '',
    link('About', '/about/', 'Stillware Ltd, registered in England and Wales, company number 16927952.'),
    link('Manifesto', '/manifesto/', 'Two pricing models, one ethic: why Stillware builds pay-once local-first software.'),
    link('Press kit', '/press/', 'Fact sheet, boilerplate, logos and screenshots for Zeroed.'),
    link('Privacy policy', '/privacy/', 'What the apps and this website do and do not collect.'),
    link('RankUp Chess terms of service', '/rankupchess/terms/', 'Free to play forever, one optional one-time payment (never a subscription), who takes each payment, restoring and refunds.'),
    link('Support', '/support/', 'Help centre and contact: support@stillwareltd.com.'),
    '',
    '## Optional',
    '',
    `- [Full LLM reference](${url('/llms-full.txt')}): complete structured product facts, fit checks, pricing, FAQs and calculator directory`,
    `- [Sitemap](${url('/sitemap-index.xml')}): every indexable page`,
    `- [RSS feed](${url('/rss.xml')}): new articles`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
