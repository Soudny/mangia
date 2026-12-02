import { useT } from '@/shared/i18n/use-i18n';
import { PageHeader } from '@/shared/ui/page-header';
import type { PreferredChainsDetails } from '@mangia/contracts/prices';
import { ChainGroup } from '../components/chain-group';
import { SaveBar } from '../components/save-bar';
import { SelectionActions } from '../components/selection-actions';
import { useChainSelection } from '../hooks/use-chain-selection';
import { CHAIN_GROUP_LABELS, chainsInGroup } from '../model/chain-groups';

type Props = { details: PreferredChainsDetails };

export function ChainPicker({ details }: Props) {
  const t = useT();
  const selection = useChainSelection(details);
  const count = selection.picked.size;
  return (
    <>
      <PageHeader title={t('stores.title')}>
        <SelectionActions onSelectAll={selection.selectAll} onClear={selection.clear} />
      </PageHeader>
      <p className="mb-2 text-muted">{t('stores.help')}</p>
      <p className="mb-6 text-sm font-semibold">{count === 0 ? t('stores.noneSelected') : t('stores.selectedCount', { count })}</p>
      <div className="space-y-6">
        {CHAIN_GROUP_LABELS.map(({ group, label }) => (
          <ChainGroup
            key={group}
            label={t(label)}
            chains={chainsInGroup(details.chains, group)}
            picked={selection.picked}
            onToggle={selection.toggle}
          />
        ))}
      </div>
      <SaveBar isSaving={selection.isSaving} wasSaved={selection.wasSaved} error={selection.error} onSave={selection.save} />
    </>
  );
}
