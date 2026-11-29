import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { NamedRef } from '../../../shared/cookbook';
import { useT } from '../../i18n/i18n';
import { useDishes, useIngredientMutations, useIngredients } from './api';

/**
 * Searchable picker for an ingredient or a component. Typing a name that
 * doesn't exist offers to create it as a new ingredient.
 */
export function RefPicker({
  value,
  onChange,
  excludeComponentId,
  autoFocus,
}: {
  value: NamedRef | null;
  onChange: (ref: NamedRef) => void;
  /** The component being edited can't contain itself. */
  excludeComponentId?: number;
  autoFocus?: boolean;
}) {
  const t = useT();
  const listId = useId();
  const ingredients = useIngredients();
  const components = useDishes('component');
  const { create } = useIngredientMutations();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(value?.name ?? '');
  const [active, setActive] = useState(0);
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => setText(value?.name ?? ''), [value?.name]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) {
        setOpen(false);
        setText(value?.name ?? '');
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open, value?.name]);

  const options = useMemo(() => {
    const needle = text.trim().toLowerCase();
    const match = (name: string) => !needle || value?.name === text || name.toLowerCase().includes(needle);
    const ings: NamedRef[] = (ingredients.data ?? []).filter((i) => match(i.name)).map((i) => ({ type: 'ingredient', id: i.id, name: i.name }));
    const comps: NamedRef[] = (components.data ?? [])
      .filter((c) => c.id !== excludeComponentId && match(c.name))
      .map((c) => ({ type: 'component', id: c.id, name: c.name }));
    return [...ings.slice(0, 40), ...comps.slice(0, 20)];
  }, [text, ingredients.data, components.data, excludeComponentId, value?.name]);

  const trimmed = text.trim();
  const exact = (ingredients.data ?? []).some((i) => i.name.toLowerCase() === trimmed.toLowerCase());
  const canCreate = trimmed.length > 0 && !exact && value?.name !== text;
  const total = options.length + (canCreate ? 1 : 0);

  async function choose(index: number) {
    if (index < options.length) {
      onChange(options[index]!);
      setText(options[index]!.name);
    } else if (canCreate) {
      const { id } = await create.mutateAsync({ name: trimmed, category: null, isStaple: false });
      onChange({ type: 'ingredient', id, name: trimmed });
      setText(trimmed);
    }
    setOpen(false);
  }

  return (
    <div ref={wrapper} className="relative min-w-0 flex-1">
      <input
        className="input"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={t('versions.pickRef')}
        placeholder={t('picker.search')}
        autoFocus={autoFocus}
        value={text}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setText(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, total - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === 'Enter' && open && total > 0) {
            e.preventDefault();
            void choose(active);
          } else if (e.key === 'Escape') {
            setOpen(false);
            setText(value?.name ?? '');
          }
        }}
      />
      {value?.type === 'component' && !open && (
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-ink-soft">{t('dishes.kindComponent')}</span>
      )}
      {open && (
        <ul id={listId} role="listbox" className="absolute z-20 mt-1 max-h-64 w-full min-w-56 overflow-y-auto rounded-lg border border-line bg-surface py-1 shadow-lg">
          {options.map((o, i) => {
            const firstComp = o.type === 'component' && (i === 0 || options[i - 1]!.type !== 'component');
            return (
              <li key={`${o.type}:${o.id}`} role="presentation">
                {firstComp && <div className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">{t('picker.components')}</div>}
                <button
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  className={`block w-full px-3 py-1.5 text-left text-sm ${i === active ? 'bg-accent-soft' : 'hover:bg-surface-2'}`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => void choose(i)}
                >
                  {o.name}
                </button>
              </li>
            );
          })}
          {canCreate && (
            <li role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={active === options.length}
                className={`block w-full px-3 py-1.5 text-left text-sm text-accent ${active === options.length ? 'bg-accent-soft' : 'hover:bg-surface-2'}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => void choose(options.length)}
              >
                + {t('picker.create', { name: trimmed })}
              </button>
            </li>
          )}
          {total === 0 && <li className="px-3 py-2 text-sm text-ink-soft">{t('picker.nothing')}</li>}
        </ul>
      )}
    </div>
  );
}
