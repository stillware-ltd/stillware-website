// Paddle Billing client-side configuration.
//
// The token is a "client-side token" from Paddle Dashboard → Developer Tools
// → Authentication. It is designed to be exposed publicly — it can only
// initiate checkouts, not modify, refund, or read sensitive data.
//
// Price IDs MUST also be present in the server-side
// `netlify/functions/lib/products.ts` PRICE_ID_TO_PRODUCT map so the webhook
// can attribute purchases to the correct product.

export const PADDLE_CLIENT_TOKEN = "live_856dd9f9d28761a6baa63024711";

/**
 * Licence product a checkout grants. Must stay in sync with `ProductSlug` in
 * `netlify/functions/lib/products.ts`, since that is what ends up in the
 * `licenses.product` column.
 */
export type ProductSlug = "zeroed" | "rankup" | "held";

/**
 * URL segment under `/buy/`. There is one checkout page per Paddle *price*,
 * not per product: RankUp Chess is priced differently on macOS than on
 * Windows/Linux, so it has two pages that both grant a `rankup` licence.
 *
 * A dedicated page per price is deliberate — a missing page 404s visibly,
 * whereas a `?price=` parameter an existing page ignored would quietly charge
 * the wrong amount.
 */
export type CheckoutSlug = "zeroed" | "rankup" | "rankup-mac" | "rankup-every-device" | "rankup-upgrade" | "held";

export interface PaddleProductConfig {
  /** Licence product this checkout grants. Not necessarily the URL slug. */
  slug: ProductSlug;
  name: string;
  tagline: string;
  priceId: string;
  /** When `true`, the buy page shows a "coming soon" message instead of
   * opening the Paddle overlay. Use this for products whose Paddle price
   * hasn't been created yet, so the deploy can go out before the price ID
   * is known. */
  comingSoon?: boolean;
  /** App Store listing, shown on the buy page so iPhone/iPad users buy
   * inside the app (Apple requires in-app purchase there; a Paddle licence
   * does not unlock the iOS build). */
  appStoreUrl?: string;
  /** What the licence covers, shown before checkout when it is tied to a platform.
   * RankUp Chess licences are per platform (founder, 2026-10-14); the licence
   * server enforces it (netlify/functions/lib/products.ts). */
  licenceNote?: string;
  /** Heading and text of the "not available yet" state (no price id, or `comingSoon`), in place of "Coming Soon". */
  unavailableHeading?: string;
  unavailableText?: string;
  /**
   * Only the Every device upgrade page sets this. The desktop app opens it with
   * `?licence=<64 hex>` (the SHA-256 of the buyer's key, as the licence server's hashLicenseKey
   * makes it), and the page passes a well-formed value to Paddle as `customData: { licence }`, so
   * the server upgrades that key in place. Every other page ignores the parameter.
   */
  passesLicence?: boolean;
  /** Where Paddle sends the buyer afterwards. `/buy/success` when left out. */
  successPath?: string;
  /**
   * A Paddle discount code the buy page applies by itself when its address has no `discount_code`
   * of its own (one in the address always wins). `until` is an ISO 8601 instant: the page compares
   * it with the visitor's clock when it loads (the site is static, so not at build time) and stops
   * sending the code from that instant on. Keep `until` no later than the discount's own expiry in
   * Paddle, so an expired code is never sent.
   */
  defaultDiscount?: { code: string; until: string };
}

export const PADDLE_PRODUCTS: Record<CheckoutSlug, PaddleProductConfig> = {
  zeroed: {
    slug: "zeroed",
    name: "Zeroed",
    tagline: "Software you own.",
    priceId: "pri_01knnyfj5zezrch30qqbzkc378",
    appStoreUrl: "https://apps.apple.com/app/id6804301133",
    // The founder price. The Paddle price is $39.99; the $19.99 that /zeroed/ advertises until
    // The founder price runs until 14 February 2027 inclusive, as every public text says (founder's
    // decision, 23 Nov 2026): the default ends at 12:00 UTC on 15 February, the end of the 14th in
    // every time zone. The Paddle discount "Founders special" (code FOUNDER) must not expire before it. The app adds ?discount_code=FOUNDER itself; this covers every other way of reaching
    // /buy/zeroed, which used to show $39.99. Move `until` only together with the discount in
    // Paddle and the date on /zeroed/.
    defaultDiscount: { code: "FOUNDER", until: "2027-02-15T12:00:00Z" },
  },
  // RankUp Chess — Only on Windows (also Linux), $14.99. SWITCH DAY: the P8 tier name (docs/kl/switch-day-copy.md
  // section 2.6); the price this page opens is unchanged.
  rankup: {
    slug: "rankup",
    name: "RankUp Chess: Only on Windows",
    tagline: "Software you own.",
    priceId: "pri_01knztpnwdqxx8ecnbrjt4zkzq",
    licenceNote: "Only on Windows: this licence unlocks RankUp Chess on up to 3 Windows or Linux computers.",
  },
  // RankUp Chess — Only on Mac, $14.99 from 28 October 2026 ($19.99 before; the amount changes in Paddle
  // that day and the id stays, KD-47; this page
  // opens whichever price its id names). The macOS app links here directly; the
  // price must match `fallbackDisplayPrice` in the app's purchase_config.dart,
  // because the app never queries Paddle for a live price.
  "rankup-mac": {
    slug: "rankup",
    name: "RankUp Chess: Only on Mac",
    tagline: "Software you own.",
    priceId: "pri_01m194cc17phxmgqdqs737mw2p",
    licenceNote: "Only on Mac: this licence unlocks RankUp Chess on up to 3 Macs.",
  },

  // RankUp Chess — Every device (KL.4 opens this page). SWITCH DAY: the price id is created at KL.3.
  // Until it is filled in here AND added to EVERY_DEVICE_PADDLE_PRICE_IDS in
  // netlify/functions/lib/products.ts (and PRICE_ID_TO_PRODUCT), the page says the purchase is not
  // available yet and opens no checkout.
  "rankup-every-device": {
    slug: "rankup",
    name: "RankUp Chess: Every device",
    tagline: "Software you own.",
    priceId: "pri_01m5t1fevddc28paxqbpa4q5ks",
    unavailableHeading: "Not available yet",
    unavailableText: "Every device isn't available to buy yet. Nothing has been charged.",
    licenceNote:
      "Every device unlocks RankUp Chess on every phone, tablet and computer your family owns: Windows, Mac, Android, iPhone and iPad.",
  },
  // RankUp Chess — the Every device upgrade for a desktop key holder (KL.4 opens this page with
  // ?licence=<64 hex>). Same rules for the price id, in EVERY_DEVICE_UPGRADE_PADDLE_PRICE_IDS.
  "rankup-upgrade": {
    slug: "rankup",
    name: "RankUp Chess: add Every device",
    tagline: "Software you own.",
    priceId: "pri_01m5t1gwdqpdt1ewebtjchcpqh",
    unavailableHeading: "Not available yet",
    unavailableText: "Adding Every device isn't available yet. Nothing has been charged.",
    licenceNote:
      "Adds Every device to the RankUp Chess key you already own, and your key stays the same. If we cannot match your key, we email you a new Every device key instead, so your payment is never lost.",
    passesLicence: true,
    successPath: "/buy/success?upgrade=1",
  },
  // Held — one-time licence ($59.99 regular; $44.99 founder price for 90 days from launch,
  // 19 Dec 2026 through 19 March 2027 inclusive).
  // Paddle product: pro_01ma7xrsk81de1g243q3s5y4p2; price: pri_01ma7xwwnat5mk1tpb0x73dsqk ($59.99 USD).
  // Paddle discount "Held Founders special" (code HELDFOUNDER, $15.00 USD off) expires 20 March 2027 23:59 UTC,
  // strictly after `until` (12:00 UTC on 20 March 2027 = end of 19 March 2027 in every time zone).
  held: {
    slug: "held",
    name: "Held",
    tagline: "Your true return, in a file you own.",
    priceId: "pri_01ma7xwwnat5mk1tpb0x73dsqk",
    unavailableHeading: "Not available yet",
    unavailableText: "Held isn't available to buy yet. Nothing has been charged.",
    licenceNote:
      "One-time payment. Unlocks Held on up to 5 Windows, Mac or Linux computers, with all v1.x updates included.",
    defaultDiscount: { code: "HELDFOUNDER", until: "2027-03-20T12:00:00Z" },
  },
};

/** No price id yet (or a placeholder), or marked coming soon: the page opens no checkout. */
export function isComingSoon(config: PaddleProductConfig): boolean {
  return config.comingSoon === true || config.priceId.trim() === "" || config.priceId.includes("PLACEHOLDER");
}
