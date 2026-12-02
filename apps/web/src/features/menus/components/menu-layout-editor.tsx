import { useT } from '@/shared/i18n/use-i18n';
import type { DishListItem } from '@mangia/contracts/dishes';
import { UNSECTIONED, type DraftLayout } from '../model/draft-layout';
import type { LayoutActions } from '../model/layout-actions';
import { DishBucket } from './dish-bucket';
import { SectionCard } from './section-card';

type Props = {
  layout: DraftLayout;
  dishNames: ReadonlyMap<number, string>;
  available: DishListItem[];
  actions: LayoutActions;
};

export function MenuLayoutEditor({ layout, dishNames, available, actions }: Props) {
  const t = useT();
  const bucketProps = { layout, dishNames, available, actions };
  return (
    <section>
      <h2 className="mb-1 font-semibold">{t('menus.layout')}</h2>
      <p className="mb-3 text-xs text-muted">{t('menus.onlyDishes')}</p>
      <div className="space-y-5">
        {layout.sections.map((section, index) => (
          <SectionCard
            key={section.key}
            name={section.name}
            isFirst={index === 0}
            isLast={index === layout.sections.length - 1}
            onRename={(name) => {
              actions.renameSection(index, name);
            }}
            onMove={(by) => {
              actions.moveSection(index, by);
            }}
            onRemove={() => {
              actions.removeSection(index);
            }}
          >
            <DishBucket bucket={index} {...bucketProps} />
          </SectionCard>
        ))}
        <div className="rounded-md border border-dashed border-line p-3">
          <h3 className="mb-2 text-sm font-semibold text-muted">{t('menus.outsideSections')}</h3>
          <DishBucket bucket={UNSECTIONED} {...bucketProps} />
        </div>
        <button type="button" className="btn-secondary" onClick={actions.addSection}>
          + {t('menus.addSection')}
        </button>
      </div>
    </section>
  );
}
