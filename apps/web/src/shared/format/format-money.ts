const money = new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' });

export const formatCents = (cents: number): string => money.format(cents / 100);
