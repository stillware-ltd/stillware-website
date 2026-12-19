import test, { after, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import type { Client } from "@libsql/client";
import { hashLicenseKey } from "../../netlify/functions/lib/crypto.js";
import { getDb } from "../../netlify/functions/lib/db.js";
import {
  HOUSEHOLD_PRODUCTS,
  PRICE_ID_TO_PLATFORM,
  PRICE_ID_TO_PRODUCT,
  PRODUCTS,
  TRIAL_PRODUCTS,
  isHouseholdProduct,
  isTrialProduct,
  isValidProduct,
} from "../../netlify/functions/lib/products.js";
import { PADDLE_PRODUCTS, isComingSoon } from "../../src/config/paddle.js";
import { freshDb, lastDbUrl } from "./helpers.js";

type Handler = (req: Request, ctx: never) => Promise<Response>;
let db: Client;
let activate: Handler;
let deactivate: Handler;
let validate: Handler;
const saved: Record<string, string | undefined> = {};
let counter = 0;

before(async () => {
  for (const k of ["TURSO_DATABASE_URL", "TURSO_AUTH_TOKEN"]) saved[k] = process.env[k];
  db = await freshDb();
  process.env.TURSO_DATABASE_URL = lastDbUrl();
  process.env.TURSO_AUTH_TOKEN = "test-token-not-real";
  activate = (await import("../../netlify/functions/license-activate.js")).default as never;
  deactivate = (await import("../../netlify/functions/license-deactivate.js")).default as never;
  validate = (await import("../../netlify/functions/license-validate.js")).default as never;
});

after(() => {
  try {
    getDb().close();
  } catch {
    /* never opened */
  }
  for (const [k, v] of Object.entries(saved)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
});

beforeEach(async () => {
  for (const t of ["activations", "license_keys", "licenses"]) {
    await db.execute(`DELETE FROM ${t}`).catch(() => {});
  }
});

async function addLicence(product: "zeroed" | "rankup" | "qtc" | "held") {
  const licenceKey = `HELD-${++counter}-${crypto.randomBytes(6).toString("hex")}`;
  const id = crypto.randomBytes(16).toString("hex");
  await db.execute({
    sql: `INSERT INTO licenses (id, key_hash, email, paddle_txn_id, product, max_activations, created_at, revoked, platform, tier)
          VALUES (?, ?, 'not-stored', ?, ?, ?, '2026-12-19 12:00:00', 0, NULL, NULL)`,
    args: [id, hashLicenseKey(licenceKey), `txn-${counter}`, product, PRODUCTS[product].maxActivations],
  });
  return { licenceKey, id };
}

async function post(handler: Handler, body: Record<string, unknown>) {
  const res = await handler(
    new Request("https://www.stillwareltd.com/api/licenses/x", { method: "POST", body: JSON.stringify(body) }),
    {} as never
  );
  return { status: res.status, body: (await res.json()) as any };
}

test("products: held is registered with 5 activations, no server trial, and no household record", () => {
  assert.equal(isValidProduct("held"), true);
  assert.deepEqual(PRODUCTS.held, {
    slug: "held",
    name: "Held",
    tagline: "Your true return, in a file you own.",
    maxActivations: 5,
    pageUrl: "https://www.stillwareltd.com/held/",
  });
  assert.equal(PRICE_ID_TO_PRODUCT["pri_01ma7xwwnat5mk1tpb0x73dsqk"], "held");
  for (const priceId of Object.keys(PRICE_ID_TO_PLATFORM)) {
    assert.notEqual(PRICE_ID_TO_PRODUCT[priceId], "held");
  }
  assert.equal(isTrialProduct("held"), false);
  assert.deepEqual(TRIAL_PRODUCTS, ["zeroed", "rankup"]);
  assert.equal(isHouseholdProduct("held"), false);
  assert.deepEqual(HOUSEHOLD_PRODUCTS, ["rankup"]);
});

test("checkout: /buy/held/ is live with its Paddle price id and 90-day founder discount", () => {
  const c = PADDLE_PRODUCTS.held;
  assert.equal(c.slug, "held");
  assert.equal(c.priceId, "pri_01ma7xwwnat5mk1tpb0x73dsqk");
  assert.equal(isComingSoon(c), false);
  assert.equal(isComingSoon({ ...c, priceId: "" }), true);
  assert.deepEqual(c.defaultDiscount, { code: "HELDFOUNDER", until: "2027-03-20T12:00:00Z" });
  assert.match(c.unavailableHeading ?? "", /Not available yet/);
  assert.match(c.unavailableText ?? "", /Nothing has been charged/);
});

test("held keys are strictly isolated from Zeroed, RankUp, and Paved keys", async () => {
  const zeroed = await addLicence("zeroed");
  const held = await addLicence("held");

  const cross1 = await post(activate, { product: "held", license_key: zeroed.licenceKey, machine_id: "m1", platform: "windows" });
  assert.equal(cross1.status, 404);
  assert.deepEqual(cross1.body, { success: false, error: "Invalid license key." });

  const cross2 = await post(activate, { product: "zeroed", license_key: held.licenceKey, machine_id: "m1", platform: "windows" });
  assert.equal(cross2.status, 404);

  const cross3 = await post(activate, { license_key: held.licenceKey, machine_id: "m1" });
  assert.equal(cross3.status, 404);
});

test("held activates up to 5 devices, validates, and deactivates cleanly", async () => {
  const held = await addLicence("held");
  const instanceIds: string[] = [];

  for (let i = 1; i <= 5; i++) {
    const res = await post(activate, {
      product: "held",
      license_key: held.licenceKey,
      machine_id: `held-machine-${i}`,
      platform: i % 2 === 0 ? "macos" : "windows",
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.instance_id);
    instanceIds.push(res.body.instance_id);
  }

  // 6th distinct device is refused
  const sixth = await post(activate, {
    product: "held",
    license_key: held.licenceKey,
    machine_id: "held-machine-6",
    platform: "linux",
  });
  assert.equal(sixth.status, 403);
  assert.match(sixth.body.error, /Activation limit reached \(5 devices\)/);

  // Validate succeeds
  const val = await post(validate, { product: "held", license_key: held.licenceKey });
  assert.equal(val.status, 200);
  assert.equal(val.body.valid, true);

  // Deactivate 1st device frees a slot for the 6th
  const deact = await post(deactivate, {
    product: "held",
    license_key: held.licenceKey,
    instance_id: instanceIds[0],
  });
  assert.equal(deact.status, 200);
  assert.equal(deact.body.deactivated, true);

  const sixthRetry = await post(activate, {
    product: "held",
    license_key: held.licenceKey,
    machine_id: "held-machine-6",
    platform: "linux",
  });
  assert.equal(sixthRetry.status, 200);
  assert.equal(sixthRetry.body.success, true);
});
