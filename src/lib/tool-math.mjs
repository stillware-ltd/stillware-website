// Pure client-side calculation engines for Stillware's Phase 3 free tools.
// Exported as a standalone ESM module so both browser pages and Node unit tests verify the exact same code.

/**
 * Compute exact Money-Weighted Annualized Return (XIRR) using ACT/365.
 * Cashflows: [{ date: 'YYYY-MM-DD', amount: number }]
 * Convention: contributions/outflows are negative, withdrawals and terminal portfolio value are positive.
 */
export function computeXIRR(cashflows) {
  if (!Array.isArray(cashflows) || cashflows.length < 2) return null;
  const parsed = cashflows
    .map((cf) => ({ t: Date.parse(cf.date + 'T00:00:00Z'), a: Number(cf.amount) }))
    .filter((cf) => Number.isFinite(cf.t) && Number.isFinite(cf.a) && cf.a !== 0)
    .sort((x, y) => x.t - y.t);

  if (parsed.length < 2) return null;
  const hasNeg = parsed.some((p) => p.a < 0);
  const hasPos = parsed.some((p) => p.a > 0);
  if (!hasNeg || !hasPos) return null;

  const t0 = parsed[0].t;
  const dayMs = 86400000;
  const years = parsed.map((p) => (p.t - t0) / (dayMs * 365));
  if (years[years.length - 1] <= 0) return null;

  const npv = (rate) => {
    let sum = 0;
    for (let i = 0; i < parsed.length; i++) {
      sum += parsed[i].a / Math.pow(1 + rate, years[i]);
    }
    return sum;
  };

  const dnpv = (rate) => {
    let sum = 0;
    for (let i = 0; i < parsed.length; i++) {
      const y = years[i];
      if (y === 0) continue;
      sum -= (y * parsed[i].a) / Math.pow(1 + rate, y + 1);
    }
    return sum;
  };

  // Newton-Raphson first
  let r = 0.08;
  for (let iter = 0; iter < 60; iter++) {
    if (r <= -0.9999) break;
    const f = npv(r);
    if (Math.abs(f) < 1e-7) return r;
    const df = dnpv(r);
    if (Math.abs(df) < 1e-12) break;
    const next = r - f / df;
    if (!Number.isFinite(next) || next <= -0.9999 || next > 100) break;
    if (Math.abs(next - r) < 1e-9) return next;
    r = next;
  }

  // Fallback robust bisection over [-0.99, 10.0]
  let lo = -0.99;
  let hi = 10.0;
  let fLo = npv(lo);
  let fHi = npv(hi);
  if (fLo * fHi > 0) return null;
  for (let iter = 0; iter < 120; iter++) {
    const mid = (lo + hi) / 2;
    const fMid = npv(mid);
    if (Math.abs(fMid) < 1e-7 || (hi - lo) < 1e-9) return mid;
    if (fLo * fMid <= 0) {
      hi = mid;
      fHi = fMid;
    } else {
      lo = mid;
      fLo = fMid;
    }
  }
  return (lo + hi) / 2;
}

/**
 * Smart "New Cash" (Buy-Only) Portfolio Rebalancer.
 * Allocates `newCash` across holdings to minimize overweight/underweight drift without selling anything.
 * holdings: [{ name: string, value: number, targetPct: number }]
 * Returns { totalBefore, totalAfter, rows: [{ name, value, targetPct, beforePct, buyAmount, valueAfter, afterPct, driftBefore, driftAfter }] }
 */
export function computeNewCashRebalance(holdings, newCash) {
  const clean = holdings
    .map((h) => ({
      name: String(h.name || 'Holding').trim() || 'Holding',
      value: Math.max(0, Number(h.value) || 0),
      targetPct: Math.max(0, Number(h.targetPct) || 0),
    }))
    .filter((h) => h.targetPct > 0 || h.value > 0);

  const cash = Math.max(0, Number(newCash) || 0);
  const targetSum = clean.reduce((s, h) => s + h.targetPct, 0);
  if (clean.length === 0 || targetSum <= 0) return null;

  const totalBefore = clean.reduce((s, h) => s + h.value, 0);
  const totalAfter = totalBefore + cash;

  // Normalized target weights
  const weights = clean.map((h) => h.targetPct / targetSum);

  // Exact buy-only projection (minimize sum of squared shortfalls / water-filling):
  // If we could sell, desired value is w_i * totalAfter, so gap_i = w_i * totalAfter - value_i.
  // For buy-only, we iteratively remove overweight holdings (gap_i <= 0) and distribute cash proportionally
  // to the remaining active holdings' targets so every active holding lands on the exact same ratio V_i / w_i = lambda.
  const active = clean.map((_, i) => weights[i] > 0);
  let buys = new Array(clean.length).fill(0);

  if (cash > 0) {
    while (true) {
      let activeWeightSum = 0;
      let activeValueSum = 0;
      for (let i = 0; i < clean.length; i++) {
        if (active[i]) {
          activeWeightSum += weights[i];
          activeValueSum += clean[i].value;
        }
      }
      if (activeWeightSum <= 0) break;
      const lambda = (activeValueSum + cash) / activeWeightSum;
      let dropped = false;
      for (let i = 0; i < clean.length; i++) {
        if (active[i] && clean[i].value > weights[i] * lambda + 1e-9) {
          active[i] = false;
          dropped = true;
        }
      }
      if (!dropped) {
        for (let i = 0; i < clean.length; i++) {
          buys[i] = active[i] ? Math.max(0, weights[i] * lambda - clean[i].value) : 0;
        }
        break;
      }
    }
  }

  // Round buys to exact cents while preserving total sum === cash (largest remainder method)
  const totalCents = Math.round(cash * 100);
  const exactCents = buys.map((b) => b * 100);
  const floorCents = exactCents.map((c) => Math.floor(c));
  let remainder = totalCents - floorCents.reduce((a, b) => a + b, 0);
  const order = exactCents
    .map((c, i) => ({ i, frac: c - floorCents[i] }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < remainder && k < order.length; k++) {
    floorCents[order[k].i] += 1;
  }
  buys = floorCents.map((c) => c / 100);

  const rows = clean.map((h, i) => {
    const normTarget = weights[i] * 100;
    const beforePct = totalBefore > 0 ? (h.value / totalBefore) * 100 : 0;
    const valueAfter = h.value + buys[i];
    const afterPct = totalAfter > 0 ? (valueAfter / totalAfter) * 100 : 0;
    return {
      name: h.name,
      value: h.value,
      targetPct: normTarget,
      beforePct,
      buyAmount: buys[i],
      valueAfter,
      afterPct,
      driftBefore: beforePct - normTarget,
      driftAfter: afterPct - normTarget,
    };
  });

  const maxDriftBefore = Math.max(...rows.map((r) => Math.abs(r.driftBefore)));
  const maxDriftAfter = Math.max(...rows.map((r) => Math.abs(r.driftAfter)));
  return { totalBefore, totalAfter, cash, targetSum, maxDriftBefore, maxDriftAfter, rows };
}

/**
 * RFC-4180 aware CSV parser (handles quoted commas, escaped quotes, CRLF/LF).
 */
export function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }
  return rows;
}

const CATEGORY_RULES = [
  ['Housing', /\b(rent|mortgage|landlord|council tax|hoa|property|letting)\b/i],
  ['Groceries', /\b(tesco|sainsbury|aldi|lidl|asda|waitrose|morrisons|marks|m&s|ocado|kroger|trader joe|whole foods|walmart|costco|safeway|publix|supermarket|grocery|market)\b/i],
  ['Utilities & Bills', /\b(electric|energy|octopus|british gas|edf|water|thames|broadband|virgin media|bt |sky |comcast|verizon|at&t|t-mobile|vodafone|o2 |ee |three |insurance|aviva|admiral|geico|state farm)\b/i],
  ['Subscriptions', /\b(netflix|spotify|apple\.com|icloud|amazon prime|disney|youtube|ynab|monarch|adobe|microsoft 365|google one|dropbox|audible|chatgpt|openai|claude|nyt|economist|gym|puregym|peloton)\b/i],
  ['Transport', /\b(uber|lyft|shell|bp |esso|texaco|petrol|fuel|tfl|trainline|national rail|parking|transit|metro|bus|airline|easyjet|ryanair|delta|united|mot |halfords)\b/i],
  ['Dining & Coffee', /\b(coffee|starbucks|costa|pret|greggs|cafe|restaurant|nando|mcdonald|kfc|subway|pizza|deliveroo|ubereats|doordash|just eat|pub|bar|bakery|chipotle|panera)\b/i],
  ['Shopping', /\b(amazon|ebay|ikea|argos|target|john lewis|zara|h&m|uniqlo|nike|boots|pharmacy|cvs|walgreens|etsy|apple store)\b/i],
];

export function categorizeMerchant(desc, amount) {
  if (amount > 0) return 'Income';
  for (const [cat, rx] of CATEGORY_RULES) {
    if (rx.test(desc)) return cat;
  }
  return 'Other Spending';
}

export function parseMoney(val) {
  if (val == null) return NaN;
  const s = String(val).trim();
  if (!s) return NaN;
  const negParen = /^\(.*\)$/.test(s);
  const cleaned = s.replace(/[£$€,\s()]/g, '');
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return NaN;
  return negParen ? -Math.abs(n) : n;
}

/**
 * Analyze a bank statement CSV locally: detects columns, categorizes spend, flags recurring charges.
 */
export function analyzeBankCsv(csvText) {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return null;

  const header = rows[0].map((h) => h.toLowerCase());
  const findCol = (rx) => header.findIndex((h) => rx.test(h));

  let dateIdx = findCol(/date|posted|time/);
  let descIdx = findCol(/desc|merchant|payee|memo|name|narrative|details|reference/);
  let amtIdx = findCol(/^amount$|value|net|total/);
  let debitIdx = findCol(/debit|paid out|withdrawal|outflow|money out/);
  let creditIdx = findCol(/credit|paid in|deposit|inflow|money in/);

  if (dateIdx < 0) dateIdx = 0;
  if (descIdx < 0) descIdx = Math.min(1, header.length - 1);
  if (amtIdx < 0 && debitIdx < 0 && creditIdx < 0) {
    amtIdx = header.length - 1;
  }

  const txns = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (r.length < 2) continue;
    const date = r[dateIdx] || '';
    const desc = r[descIdx] || 'Unknown';
    let amount = NaN;
    if (amtIdx >= 0) {
      amount = parseMoney(r[amtIdx]);
    } else {
      const deb = debitIdx >= 0 ? parseMoney(r[debitIdx]) : NaN;
      const cred = creditIdx >= 0 ? parseMoney(r[creditIdx]) : NaN;
      if (Number.isFinite(deb) && deb !== 0) amount = -Math.abs(deb);
      else if (Number.isFinite(cred) && cred !== 0) amount = Math.abs(cred);
    }
    if (!Number.isFinite(amount) || amount === 0) continue;
    const category = categorizeMerchant(desc, amount);
    txns.push({ date, desc, amount, category });
  }

  if (txns.length === 0) return null;

  let totalIn = 0;
  let totalOut = 0;
  const byCategory = new Map();
  const merchantGroups = new Map();

  for (const t of txns) {
    if (t.amount > 0) {
      totalIn += t.amount;
    } else {
      const out = Math.abs(t.amount);
      totalOut += out;
      byCategory.set(t.category, (byCategory.get(t.category) || 0) + out);
      const norm = t.desc.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
      const key = `${norm}|${out.toFixed(2)}`;
      if (!merchantGroups.has(key)) merchantGroups.set(key, { desc: t.desc, amount: out, count: 0, category: t.category });
      merchantGroups.get(key).count += 1;
    }
  }

  const categories = [...byCategory.entries()]
    .map(([name, total]) => ({ name, total, pct: totalOut > 0 ? (total / totalOut) * 100 : 0 }))
    .sort((a, b) => b.total - a.total);

  const recurring = [...merchantGroups.values()]
    .filter((m) => m.count >= 2 || m.category === 'Subscriptions')
    .sort((a, b) => b.amount * b.count - a.amount * a.count);

  return {
    count: txns.length,
    totalIn,
    totalOut,
    net: totalIn - totalOut,
    categories,
    recurring,
    txns,
  };
}

/**
 * Generate a balanced Round-Robin chess tournament schedule (Circle Method).
 * Handles odd player counts by inserting a 'BYE'.
 */
export function generateRoundRobin(rawPlayers) {
  const players = rawPlayers.map((p) => String(p).trim()).filter(Boolean);
  if (players.length < 2) return null;

  const list = [...players];
  const hasBye = list.length % 2 === 1;
  if (hasBye) list.push('BYE');

  const n = list.length;
  const numRounds = n - 1;
  const half = n / 2;
  const rounds = [];

  const rot = list.slice(1);
  for (let r = 0; r < numRounds; r++) {
    const line = [list[0], ...rot];
    const matches = [];
    for (let i = 0; i < half; i++) {
      const a = line[i];
      const b = line[n - 1 - i];
      if (a === 'BYE' || b === 'BYE') {
        matches.push({ white: a === 'BYE' ? b : a, black: 'BYE', isBye: true });
      } else {
        // Alternate white/black on board 0 and odd/even boards for fair colour balance
        const flip = i === 0 ? r % 2 === 1 : (r + i) % 2 === 1;
        matches.push({ white: flip ? b : a, black: flip ? a : b, isBye: false });
      }
    }
    rounds.push({ round: r + 1, matches });
    rot.unshift(rot.pop());
  }

  return { players, numRounds, hasBye, rounds };
}
