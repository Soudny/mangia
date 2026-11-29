import { TIERS, type Tier } from '../../../shared/cookbook';
import type { ChoiceRecords } from '../../../shared/lab';
import { findRecord, RecordBadge } from '../lab/RecordsTable';
import { useT } from '../../i18n/i18n';
import { emptyItem, emptyOption, emptySlot, type DraftLine, type DraftOption } from './drafts';
import { RefPicker } from './RefPicker';

export const tierClass: Record<Tier, string> = {
  best: 'border-accent bg-accent-soft text-ink',
  good: 'border-line bg-surface-2 text-ink',
  fallback: 'border-line bg-surface text-ink-soft',
  no: 'border-danger/40 bg-danger-soft text-danger',
};

/** Ordered list editor for items and tiered choices. */
export function LinesEditor({
  lines,
  onChange,
  excludeComponentId,
  records,
}: {
  lines: DraftLine[];
  onChange: (lines: DraftLine[]) => void;
  excludeComponentId?: number;
  /** Option records from the Lab, shown next to the tiers as evidence. */
  records?: ChoiceRecords[];
}) {
  const t = useT();
  const update = (i: number, line: DraftLine) => onChange(lines.map((l, j) => (j === i ? line : l)));
  const move = (i: number, by: number) => {
    const next = [...lines];
    const [line] = next.splice(i, 1);
    next.splice(i + by, 0, line!);
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {lines.length === 0 && <p className="text-sm text-ink-soft">{t('versions.noLines')}</p>}
      {lines.map((line, i) => (
        <div key={line.key} className={`rounded-lg border p-3 ${line.kind === 'slot' ? 'border-accent/40 bg-accent-soft/40' : 'border-line bg-surface'}`}>
          <div className="flex flex-wrap items-start gap-2">
            {line.kind === 'item' ? (
              <RefPicker value={line.ref} onChange={(ref) => update(i, { ...line, ref })} excludeComponentId={excludeComponentId} autoFocus={!line.ref} />
            ) : (
              <input
                className="input min-w-0 flex-1 font-medium"
                placeholder={t('versions.choicePlaceholder')}
                aria-label={t('versions.choiceName')}
                value={line.slotName}
                onChange={(e) => update(i, { ...line, slotName: e.target.value })}
              />
            )}
            <input
              className="input w-20"
              inputMode="decimal"
              placeholder={t('versions.quantity')}
              aria-label={t('versions.quantity')}
              value={line.quantity}
              onChange={(e) => update(i, { ...line, quantity: e.target.value })}
            />
            <input
              className="input w-20"
              placeholder={t('versions.unit')}
              aria-label={t('versions.unit')}
              value={line.unit}
              onChange={(e) => update(i, { ...line, unit: e.target.value })}
            />
            <input
              className="input w-full sm:w-40"
              placeholder={t('versions.note')}
              aria-label={t('versions.note')}
              value={line.note}
              onChange={(e) => update(i, { ...line, note: e.target.value })}
            />
            <div className="flex gap-1">
              <button type="button" className="btn-ghost px-2 py-1" disabled={i === 0} onClick={() => move(i, -1)} aria-label={t('versions.moveUp')}>
                ↑
              </button>
              <button
                type="button"
                className="btn-ghost px-2 py-1"
                disabled={i === lines.length - 1}
                onClick={() => move(i, 1)}
                aria-label={t('versions.moveDown')}
              >
                ↓
              </button>
              <button type="button" className="btn-ghost px-2 py-1 text-danger" onClick={() => onChange(lines.filter((_, j) => j !== i))} aria-label={t('common.remove')}>
                ✕
              </button>
            </div>
          </div>
          {line.kind === 'slot' && (
            <OptionsEditor
              options={line.options}
              onChange={(options) => update(i, { ...line, options })}
              excludeComponentId={excludeComponentId}
              recordFor={(ref) => findRecord(records, line.slotName, ref)}
            />
          )}
        </div>
      ))}
      <div className="flex flex-wrap gap-2 pt-1">
        <button type="button" className="btn-secondary" onClick={() => onChange([...lines, emptyItem()])}>
          + {t('versions.addItem')}
        </button>
        <button type="button" className="btn-secondary" onClick={() => onChange([...lines, emptySlot()])}>
          + {t('versions.addChoice')}
        </button>
      </div>
    </div>
  );
}

function OptionsEditor({
  options,
  onChange,
  excludeComponentId,
  recordFor,
}: {
  options: DraftOption[];
  onChange: (options: DraftOption[]) => void;
  excludeComponentId?: number;
  recordFor: (ref: DraftOption['ref']) => ReturnType<typeof findRecord>;
}) {
  const t = useT();
  const update = (i: number, o: DraftOption) => onChange(options.map((x, j) => (j === i ? o : x)));
  return (
    <div className="mt-3 space-y-2 border-l-2 border-accent/40 pl-3">
      {options.map((o, i) => (
        <div key={o.key} className="flex flex-wrap items-center gap-2">
          <RefPicker value={o.ref} onChange={(ref) => update(i, { ...o, ref })} excludeComponentId={excludeComponentId} />
          <select
            className={`input w-36 ${tierClass[o.tier]}`}
            value={o.tier}
            aria-label={t('versions.tier')}
            onChange={(e) => update(i, { ...o, tier: e.target.value as Tier })}
          >
            {TIERS.map((tier) => (
              <option key={tier} value={tier}>
                {t(`tiers.${tier}`)}
              </option>
            ))}
          </select>
          <RecordBadge record={recordFor(o.ref)} />
          <input
            className="input w-full sm:w-40"
            placeholder={t('versions.note')}
            aria-label={t('versions.note')}
            value={o.note}
            onChange={(e) => update(i, { ...o, note: e.target.value })}
          />
          <button
            type="button"
            className="btn-ghost px-2 py-1 text-danger"
            disabled={options.length === 1}
            onClick={() => onChange(options.filter((_, j) => j !== i))}
            aria-label={t('common.remove')}
          >
            ✕
          </button>
        </div>
      ))}
      <button type="button" className="text-sm text-accent hover:underline" onClick={() => onChange([...options, emptyOption('good')])}>
        + {t('versions.addOption')}
      </button>
    </div>
  );
}
