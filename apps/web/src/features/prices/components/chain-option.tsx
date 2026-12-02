import type { Chain } from '@mangia/contracts/chains';

type Props = { chain: Chain; isPicked: boolean; onToggle: (code: string) => void };

export function ChainOption({ chain, isPicked, onToggle }: Props) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm ${
        isPicked ? 'border-basil bg-basil-soft' : 'border-line bg-surface'
      }`}
    >
      <input
        type="checkbox"
        className="accent-[var(--basil)]"
        checked={isPicked}
        onChange={() => {
          onToggle(chain.code);
        }}
      />
      {chain.name}
    </label>
  );
}
