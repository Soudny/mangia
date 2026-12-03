import { useT } from '@/shared/i18n/use-i18n';
import { isRecipeUnit } from '@mangia/contracts/cookbook';
import { quantityText } from '../model/quantity';

type Props = { quantity: number | null; unit: string | null };

/** "500 g", "2", or nothing for a line without an amount. */
export function LineAmount({ quantity, unit }: Props) {
  const t = useT();
  if (quantity === null && !unit) return null;
  const unitText = unit && isRecipeUnit(unit) ? t(`units.${unit}`) : (unit ?? '');
  return <span className="num tabular-nums">{[quantityText(quantity), unitText].filter(Boolean).join(' ')}</span>;
}
