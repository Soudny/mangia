import { useT } from '@/shared/i18n/use-i18n';
import { PLAN_TABS, type PlanTab } from '../hooks/use-plan-tab';

type Props = { tab: PlanTab; onChange: (tab: PlanTab) => void };

export function PlanTabs({ tab, onChange }: Props) {
  const t = useT();
  return (
    <div className="inline-flex rounded-md border border-line bg-surface p-1" role="tablist">
      {PLAN_TABS.map((planTab) => (
        <button
          key={planTab}
          type="button"
          role="tab"
          aria-selected={tab === planTab}
          className={`rounded-md px-3 py-1.5 text-sm ${tab === planTab ? 'bg-basil text-on-basil' : 'text-muted hover:text-ink'}`}
          onClick={() => {
            onChange(planTab);
          }}
        >
          {t(planTab === 'timeline' ? 'plan.timeline' : 'plan.shopping')}
        </button>
      ))}
    </div>
  );
}
