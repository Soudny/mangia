import { useSearchParams } from 'react-router';

export const PLAN_TABS = ['timeline', 'shopping'] as const;
export type PlanTab = (typeof PLAN_TABS)[number];

/** Which part of a cooking plan is open, kept in the address so a link can open the shopping list. */
export function usePlanTab() {
  const [params, setParams] = useSearchParams();
  const tab: PlanTab = params.get('tab') === 'shopping' ? 'shopping' : 'timeline';
  return {
    tab,
    setTab: (next: PlanTab) => {
      setParams(next === 'timeline' ? {} : { tab: next }, { replace: true });
    },
  };
}
