// Single source of truth for Zeroed's pricing and founder-price deadline (14 Feb 2027).
// Update this file once on 15 Feb 2027 when Zeroed rolls over from $19.99 to $39.99.
export const ZEROED_PRICING = {
  founderPriceUsd: '19.99',
  regularPriceUsd: '39.99',
  founderEndIso: '2027-02-14',
  founderEndShort: '14 Feb 2027',
  founderEndLong: '14 February 2027',
  trialDays: 34,
} as const;
