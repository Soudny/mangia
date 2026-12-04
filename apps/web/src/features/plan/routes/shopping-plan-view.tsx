import { useNavigate } from 'react-router';
import { useT } from '@/shared/i18n/use-i18n';
import { Alert } from '@/shared/ui/alert';
import { EmptyState } from '@/shared/ui/empty-state';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { ShoppingPlanDetails } from '@mangia/contracts/plan';
import { useDeleteShoppingPlan } from '../api/use-delete-shopping-plan';
import { PlanAheadNotice } from '../components/plan-ahead-notice';
import { ShoppingPlanHeading } from '../components/shopping-plan-heading';
import { StoreChips } from '../components/store-chips';
import { usePlanStores } from '../hooks/use-plan-stores';
import { problemText } from '../model/problem-text';
import { toBuyCount } from '../model/shopping-list';
import { ShoppingList } from './shopping-list';
import { StoreComparison } from './store-comparison';

type Props = { plan: ShoppingPlanDetails };

export function ShoppingPlanView({ plan }: Props) {
  const t = useT();
  const navigate = useNavigate();
  const deletePlan = useDeleteShoppingPlan();
  const stores = usePlanStores(plan.id, plan.chains);
  return (
    <div className="space-y-6">
      <ShoppingPlanHeading
        plan={plan}
        onDelete={() => {
          deletePlan.mutate(plan.id, {
            onSuccess: () => {
              void navigate('/shopping', { replace: true });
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
      <PlanAheadNotice dishes={plan.dishes} items={plan.items} />
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          {plan.items.length === 0 ? <EmptyState>{t('shop.noItems')}</EmptyState> : <ShoppingList planId={plan.id} items={plan.items} />}
        </div>
        <aside className="space-y-6">
          <StoreChips chains={stores.chains} isEditing={stores.isEditing} onEdit={stores.toggleEditing} onToggle={stores.toggle} />
          <StoreComparison planId={plan.id} toBuyCount={toBuyCount(plan.items)} />
        </aside>
      </div>
    </div>
  );
}
