type Props = { label: string; isChecked: boolean; onToggle: () => void };

export function PantryCheckbox({ label, isChecked, onToggle }: Props) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm ${isChecked ? 'border-basil bg-basil-soft' : 'border-line bg-surface'}`}
    >
      <input type="checkbox" checked={isChecked} onChange={onToggle} />
      <span className="truncate">{label}</span>
    </label>
  );
}
