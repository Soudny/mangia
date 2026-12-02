import { useT } from '@/shared/i18n/use-i18n';
import { refKey, type ChoiceValues, type SlotLine } from '../model/choice-defaults';

type Props = { slots: SlotLine[]; choices: ChoiceValues; onPick: (slotName: string, key: string) => void };

export function ChoiceFields({ slots, choices, onPick }: Props) {
  const t = useT();
  return (
    <fieldset>
      <legend className="label">{t('lab.choicesUsed')}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {slots.map((slot) => (
          <div key={slot.slotName}>
            <label className="mb-1 block text-sm text-muted" htmlFor={`choice-${slot.slotName}`}>
              {slot.slotName}
            </label>
            <select
              id={`choice-${slot.slotName}`}
              className="input"
              value={choices[slot.slotName] ?? ''}
              onChange={(event) => {
                onPick(slot.slotName, event.target.value);
              }}
            >
              {slot.options.map((option) => (
                <option key={refKey(option.ref)} value={refKey(option.ref)}>
                  {option.ref.name} ({t(`tiers.${option.tier}`)})
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
