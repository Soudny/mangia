type Props = { label?: string };

export function Spinner({ label }: Props) {
  return (
    <div className="flex items-center gap-2 py-8 text-sm text-muted" role="status">
      <span className="size-4 animate-spin rounded-full border-2 border-line border-t-basil" />
      {label}
    </div>
  );
}
