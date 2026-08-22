export type ValuationResult =
  | { ok: true; medianBYN: number; count: number }
  | { ok: false; reason: 'not_enough_comps' };

export function valuateFromComps(comps: Array<{ priceBYN: number }>): ValuationResult {
  const prices = comps.map((item) => item.priceBYN).filter((price) => price > 0).sort((a, b) => a - b);
  if (prices.length < 2) {
    return { ok: false, reason: 'not_enough_comps' };
  }
  const mid = Math.floor(prices.length / 2);
  const median =
    prices.length % 2 === 0 ? Math.round((prices[mid - 1] + prices[mid]) / 2) : prices[mid];
  return { ok: true, medianBYN: median, count: prices.length };
}
