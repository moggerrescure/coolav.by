export const USD_TO_BYN_RATE = 3.28;

export function formatUSD(val: number): string {
  return `$${val.toLocaleString('ru-RU')}`;
}

export function formatBYN(val: number): string {
  return `${Math.round(val).toLocaleString('ru-RU')} BYN`;
}

export function convertUsdToByn(usd: number): number {
  return Math.round(usd * USD_TO_BYN_RATE);
}

export function calculateMonthlyLeaseBYN(priceUSD: number, downPaymentPercent = 30, years = 3): number {
  const priceBYN = convertUsdToByn(priceUSD);
  const principal = priceBYN * (1 - downPaymentPercent / 100);
  const totalWithInterest = principal * (1 + 0.12 * years);
  return Math.round(totalWithInterest / (years * 12));
}
