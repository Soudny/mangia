import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { ChainGroup } from '../../shared/chains';
import { setPreferredChainsSchema } from '../../shared/prices';
import { type ChainsResponse, usePreferredChains } from '../features/prices/api';
import { useT, type MessageKey } from '../i18n/i18n';
import { api } from '../lib/api';
import { Alert, PageHeader, Spinner } from '../ui/Field';

const GROUPS: { group: ChainGroup; label: MessageKey }[] = [
  { group: 'major', label: 'stores.groupMajor' },
  { group: 'regional', label: 'stores.groupRegional' },
  { group: 'drugstore', label: 'stores.groupDrugstore' },
];

export function StoresPage() {
  const t = useT();
  const queryClient = useQueryClient();
  const chains = usePreferredChains();
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (chains.data) setPicked(new Set(chains.data.selected));
  }, [chains.data]);

  const save = useMutation({
    mutationFn: (codes: string[]) => api.put<ChainsResponse>('/stores/chains', setPreferredChainsSchema.parse({ chains: codes })),
    onSuccess: (data) => {
      queryClient.setQueryData(['stores', 'chains'], data);
      queryClient.invalidateQueries({ queryKey: ['prices'] });
      queryClient.invalidateQueries({ queryKey: ['plan'] });
      setSaved(true);
    },
  });

  if (chains.isPending) return <Spinner label={t('common.loading')} />;
  if (chains.isError) return <Alert>{t('common.somethingWrong')}</Alert>;

  const toggle = (code: string) => {
    setSaved(false);
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title={t('stores.title')}>
        <button type="button" className="btn-ghost" onClick={() => (setSaved(false), setPicked(new Set(chains.data.chains.map((c) => c.code))))}>
          {t('stores.selectAll')}
        </button>
        <button type="button" className="btn-ghost" onClick={() => (setSaved(false), setPicked(new Set()))}>
          {t('stores.clear')}
        </button>
      </PageHeader>
      <p className="mb-2 text-ink-soft">{t('stores.help')}</p>
      <p className="mb-6 text-sm font-medium">
        {picked.size === 0 ? t('stores.noneSelected') : t('stores.selectedCount', { count: picked.size })}
      </p>

      <div className="space-y-6">
        {GROUPS.map(({ group, label }) => (
          <section key={group}>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-soft">{t(label)}</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {chains.data.chains
                .filter((c) => c.group === group)
                .map((c) => (
                  <label
                    key={c.code}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                      picked.has(c.code) ? 'border-accent bg-accent-soft' : 'border-line bg-surface'
                    }`}
                  >
                    <input type="checkbox" className="accent-[var(--accent)]" checked={picked.has(c.code)} onChange={() => toggle(c.code)} />
                    {c.name}
                  </label>
                ))}
            </div>
          </section>
        ))}
      </div>

      <div className="sticky bottom-0 mt-8 flex items-center gap-3 border-t border-line bg-bg py-4">
        <button type="button" className="btn-primary" disabled={save.isPending} onClick={() => save.mutate([...picked])}>
          {save.isPending ? t('common.saving') : t('common.save')}
        </button>
        {saved && <span className="text-sm text-accent">{t('stores.saved')}</span>}
        {save.isError && <span className="text-sm text-danger">{t('common.somethingWrong')}</span>}
      </div>
    </div>
  );
}
