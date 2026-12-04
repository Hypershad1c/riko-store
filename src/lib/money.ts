export function formatMoney(amount: number, currency: string) {
  try { return new Intl.NumberFormat("en", { style: "currency", currency }).format(amount); }
  catch { return `${amount.toFixed(2)} ${currency}`; }
}
