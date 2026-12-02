import { useT } from '@/shared/i18n/use-i18n';
import type { NamedRef } from '@mangia/contracts/cookbook';
import { firstComponentIndex } from '../model/picker-options';
import { RefPickerOption } from './ref-picker-option';

type Props = {
  id: string;
  options: NamedRef[];
  active: number;
  createName: string | null;
  onChoose: (index: number) => void;
};

export function RefPickerListbox({ id, options, active, createName, onChoose }: Props) {
  const t = useT();
  const componentsStart = firstComponentIndex(options);
  return (
    <ul
      id={id}
      role="listbox"
      className="absolute z-20 mt-1 max-h-64 w-full min-w-56 overflow-y-auto rounded-md border border-line bg-surface py-1 shadow-lg"
    >
      {options.map((option, index) => (
        <li key={`${option.type}:${String(option.id)}`} role="presentation">
          {index === componentsStart ? (
            <div className="px-3 pb-1 pt-2 text-xs font-semibold text-muted">{t('picker.components')}</div>
          ) : null}
          <RefPickerOption
            isActive={index === active}
            onChoose={() => {
              onChoose(index);
            }}
          >
            {option.name}
          </RefPickerOption>
        </li>
      ))}
      {createName === null ? null : (
        <li role="presentation">
          <RefPickerOption
            isActive={active === options.length}
            isCreate
            onChoose={() => {
              onChoose(options.length);
            }}
          >
            + {t('picker.create', { name: createName })}
          </RefPickerOption>
        </li>
      )}
      {options.length === 0 && createName === null ? <li className="px-3 py-2 text-sm text-muted">{t('picker.nothing')}</li> : null}
    </ul>
  );
}
