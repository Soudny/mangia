import { useState } from 'react';
import { useDishLab } from '@/shared/api/use-dish-lab';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { DishDetails, VersionDetails } from '@mangia/contracts/dishes';
import { PlanAheadCard } from '../components/plan-ahead-card';
import { PrerequisitesCard } from '../components/prerequisites-card';
import { RecipeIngredients } from '../components/recipe-ingredients';
import { RecipeMethod } from '../components/recipe-method';
import { VersionActions } from '../components/version-actions';
import { VersionDiffLegend } from '../components/version-diff-legend';
import { VersionHeading } from '../components/version-heading';
import { useStepPhotos } from '../hooks/use-step-photos';
import { useStoreBoughtPairs } from '../hooks/use-store-bought-pairs';
import { useVersionActions } from '../hooks/use-version-actions';
import { useVersionComparison } from '../hooks/use-version-comparison';
import { verdictsByIngredient } from '../model/ingredient-verdicts';
import { prerequisitesOf } from '../model/prerequisites';
import { TryVariationDialog } from './try-variation-dialog';

type Props = { version: VersionDetails; dish: DishDetails; onSelect: (versionId: number) => void; onEdit: () => void };

/** A version as a recipe to cook from: what to prepare ahead, then the ingredients beside the method. */
export function VersionView({ version, dish, onSelect, onEdit }: Props) {
  const actions = useVersionActions(version, dish, onSelect);
  const [isTryingVariation, setIsTryingVariation] = useState(false);
  const pairs = useStoreBoughtPairs();
  const stepPhotos = useStepPhotos(version.id, version.instructions);
  const comparison = useVersionComparison(version);
  const lab = useDishLab(dish.id);
  const prerequisites = prerequisitesOf(version.lines, pairs, version.timing.components);
  return (
    <section className="min-w-0 space-y-6">
      <ErrorAlert error={actions.error ?? stepPhotos.error} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <VersionHeading version={version} />
        <VersionActions
          canMakeMain={actions.canMakeMain}
          canDelete={actions.canDelete}
          isBusy={actions.isBusy}
          onEdit={onEdit}
          onMakeMain={actions.makeMain}
          onTryVariation={() => {
            setIsTryingVariation(true);
          }}
          onDelete={actions.remove}
        />
      </div>
      {isTryingVariation ? (
        <TryVariationDialog
          version={version}
          onCreated={onSelect}
          onClose={() => {
            setIsTryingVariation(false);
          }}
        />
      ) : null}
      <PlanAheadCard timing={version.timing} />
      {prerequisites.length > 0 ? (
        <PrerequisitesCard
          prerequisites={prerequisites}
          isBusy={actions.isBusy}
          onBuyInstead={actions.buyInstead}
          onCanBuy={(componentId) => {
            actions.pair({ type: 'component', id: componentId });
          }}
        />
      ) : null}
      {comparison ? (
        <VersionDiffLegend
          originalName={comparison.originalName}
          hasDifferences={comparison.hasDifferences}
          isShown={comparison.isShown}
          onToggle={comparison.toggle}
        />
      ) : null}
      <div className="grid gap-8 md:grid-cols-[minmax(14rem,20rem)_1fr]">
        <RecipeIngredients
          lines={version.lines}
          pairs={pairs}
          comparison={comparison?.ingredients}
          verdicts={verdictsByIngredient(lab.data)}
        />
        <RecipeMethod instructions={version.instructions} photoActions={stepPhotos} comparison={comparison?.method} />
      </div>
    </section>
  );
}
