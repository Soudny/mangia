/** Reads a typed amount ("1,5" or "0.5"); anything that is not a positive number means no amount. */
export const toQuantity = (text: string): number | null => {
  const quantity = Number(text.replace(',', '.'));
  return text.trim() === '' || !Number.isFinite(quantity) || quantity <= 0 ? null : quantity;
};

export const quantityText = (quantity: number | null): string => (quantity === null ? '' : String(quantity));
