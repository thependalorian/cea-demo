export const formatCurrency = (amt: number, currency = 'NAD') => new Intl.NumberFormat('en-NA', { style: 'currency', currency }).format(amt);
export const formatPercent = (val: number) => `${(val * 100).toFixed(2)}%`;
