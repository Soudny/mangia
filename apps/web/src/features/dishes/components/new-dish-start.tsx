import type { MessageKey } from '@/shared/i18n/translate';
import { useT } from '@/shared/i18n/use-i18n';
import type { NewDishStart } from '../model/dishes-path';

type Way = Exclude<NewDishStart, 'choose' | 'check'>;

type Props = { onStart: (start: Way) => void };

const WAYS: { start: Way; title: MessageKey; help: MessageKey }[] = [
  { start: 'url', title: 'newDish.fromLink', help: 'newDish.fromLinkHelp' },
  { start: 'text', title: 'newDish.fromText', help: 'newDish.fromTextHelp' },
];

/** The two ways to start a dish: read it from a link, or from a recipe the cook pastes. */
export function NewDishStartChoices({ onStart }: Props) {
  const t = useT();
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {WAYS.map((way) => (
        <li key={way.start}>
          <button
            type="button"
            className="card flex h-full w-full flex-col gap-1 p-4 text-left transition-colors hover:border-basil hover:bg-basil-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-basil"
            onClick={() => {
              onStart(way.start);
            }}
          >
            <span className="font-semibold">{t(way.title)}</span>
            <span className="text-sm text-muted">{t(way.help)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
