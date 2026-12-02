import { Link, useSearchParams } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import type { DishDetails } from '@mangia/contracts/dishes';
import { VersionList } from '../components/version-list';
import { dishesPath } from '../model/dishes-path';
import { selectVersionId } from '../model/select-version';
import { DishHeader } from './dish-header';
import { VersionEditor } from './version-editor';

type Props = { dish: DishDetails };

export function DishWorkspace({ dish }: Props) {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const versionId = selectVersionId(dish, params.get('v'));
  const selectVersion = (id: number) => {
    setParams({ v: String(id) }, { replace: true });
  };
  return (
    <div>
      <Link to={dishesPath(dish.kind)} className="text-sm text-muted hover:text-ink">
        ← {t('dishes.title')}
      </Link>
      <DishHeader dish={dish} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[14rem_1fr]">
        <VersionList dish={dish} selectedId={versionId} onSelect={selectVersion} />
        {versionId === null ? null : <VersionEditor key={versionId} versionId={versionId} dish={dish} onSelect={selectVersion} />}
      </div>
    </div>
  );
}
