import { Link } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import type { LineView } from '@mangia/contracts/dishes';
import { dishPath } from '../model/dishes-path';
import type { StoreBoughtPairs } from '../model/store-bought-pairs';

type Props = { line: LineView; pairs: StoreBoughtPairs };

/** What a line uses: a choice's name, a component to make (linked), or an ingredient with a way to make it. */
export function RecipeLineName({ line, pairs }: Props) {
  const t = useT();
  if (line.kind === 'slot') return <span className="font-semibold">{line.slotName}:</span>;
  if (line.ref.type === 'component') {
    return (
      <>
        <Link to={dishPath(line.ref.id)} className="font-semibold text-basil hover:underline">
          {line.ref.name}
        </Link>
        <span className="chip">{t('versions.homemade')}</span>
      </>
    );
  }
  const madeAs = pairs.madeAs.get(line.ref.id);
  return (
    <>
      <span>{line.ref.name}</span>
      {madeAs ? (
        <Link to={dishPath(madeAs.id)} className="text-xs text-muted hover:text-basil hover:underline">
          {t('versions.orMakeIt')}
        </Link>
      ) : null}
    </>
  );
}
