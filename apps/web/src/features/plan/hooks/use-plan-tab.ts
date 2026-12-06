import { useSearchParams } from 'react-router';

export const PLAN_TABS = ['timeline', 'shopping', 'review'] as const;
export type PlanTab = (typeof PLAN_TABS)[number];

/** Which part of a cooking plan is open, kept in the address so a link can open the shopping list or the review. */
export function usePlanTab() {
  const [params, setParams] = useSearchParams();
  const asked = params.get('tab');
  const tab: PlanTab = PLAN_TABS.find((planTab) => planTab === asked) ?? 'timeline';
  return {
    tab,
    setTab: (next: PlanTab) => {
      setParams(next === 'timeline' ? {} : { tab: next }, { replace: true });
    },
  };
}
