import { PantryCheckbox } from './pantry-checkbox';

type Props = {
  title: string;
  help?: string;
  items: readonly { id: number; name: string }[];
  checkedIds: ReadonlySet<number>;
  onToggle: (id: number) => void;
};

export function PantryChoices({ title, help, items, checkedIds, onToggle }: Props) {
  return (
    <section>
      {help ? (
        <>
          <h2 className="text-sm font-semibold text-muted">{title}</h2>
          <p className="mb-2 text-xs text-muted">{help}</p>
        </>
      ) : (
        <h2 className="mb-2 text-sm font-semibold text-muted">{title}</h2>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <PantryCheckbox
            key={item.id}
            label={item.name}
            isChecked={checkedIds.has(item.id)}
            onToggle={() => {
              onToggle(item.id);
            }}
          />
        ))}
      </div>
    </section>
  );
}
