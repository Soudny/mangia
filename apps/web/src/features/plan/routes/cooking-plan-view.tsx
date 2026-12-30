import { useNavigate } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { EmptyState } from '@/shared/ui/empty-state';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { CookingPlanDetails } from '@mangia/contracts/plan';
import { useDeleteCookingPlan } from '../api/use-delete-cooking-plan';
import { CookingPlanHeading } from '../components/cooking-plan-heading';
import { PlanTabs } from '../components/plan-tabs';
import { StoreChips } from '../components/store-chips';
import { usePlanStores } from '../hooks/use-plan-stores';
import { usePlanTab } from '../hooks/use-plan-tab';
import { problemText } from '../model/problem-text';
import { toBuyCount } from '../model/shopping-list';
import { FreezerPanel } from './freezer-panel';
import { PlanReviewsPanel } from './plan-reviews-panel';
import { PlanTimelinePanel } from './plan-timeline-panel';
import { ShoppingList } from './shopping-list';
import { StoreComparison } from './store-comparison';

type Props = { plan: CookingPlanDetails };

/** A cooking plan: when to make what (the timeline), and what to buy where (the shopping). */
export function CookingPlanView({ plan }: Props) {
  const t = useT();
  const navigate = useNavigate();
  const deletePlan = useDeleteCookingPlan();
  const stores = usePlanStores(plan.id, plan.chains);
  const { tab, setTab } = usePlanTab();
  return (
    <div className="space-y-6">
      <CookingPlanHeading
        plan={plan}
        onDelete={() => {
          deletePlan.mutate(plan.id, {
            onSuccess: () => {
              void navigate('/plans', { replace: true });
            },
          });
        }}
      />
      <ErrorAlert error={deletePlan.error ?? stores.error} />
      {plan.problems.map((problem) => (
        <Alert key={`${problem.code}-${problem.dishName}-${problem.slotName ?? ''}`} kind="info">
          {problemText(t, problem)}
        </Alert>
      ))}
      <FreezerPanel plan={plan} />
      <PlanTabs tab={tab} onChange={setTab} />
      {tab === 'timeline' ? (
        <PlanTimelinePanel
          plan={plan}
          onOpenShopping={() => {
            setTab('shopping');
          }}
        />
      ) : null}
      {tab === 'review' ? <PlanReviewsPanel planId={plan.id} /> : null}
      {tab === 'shopping' ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="min-w-0">
            {plan.items.length === 0 ? <EmptyState>{t('shop.noItems')}</EmptyState> : <ShoppingList planId={plan.id} items={plan.items} />}
          </div>
          <aside className="space-y-6">
            <StoreChips chains={stores.chains} isEditing={stores.isEditing} onEdit={stores.toggleEditing} onToggle={stores.toggle} />
            <StoreComparison planId={plan.id} toBuyCount={toBuyCount(plan.items)} />
          </aside>
        </div>
      ) : null}
    </div>
  );
}
