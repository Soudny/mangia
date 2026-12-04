import { Photo } from '@/shared/ui/photo';
import type { MenuDish } from '@mangia/contracts/menus';

type Props = { dishes: MenuDish[]; picked: readonly number[]; onToggle: (dishId: number) => void };

export function GuestDishList({ dishes, picked, onToggle }: Props) {
  return (
    <ul className="divide-y divide-line/70">
      {dishes.map((dish) => {
        const isPicked = picked.includes(dish.id);
        return (
          <li key={dish.id}>
            <button
              type="button"
              aria-pressed={isPicked}
              onClick={() => {
                onToggle(dish.id);
              }}
              className={`flex w-full items-start gap-4 rounded-lg px-3 py-4 text-left transition-colors ${isPicked ? 'bg-basil-soft' : 'active:bg-paper'}`}
            >
              {dish.imageId ? <Photo image={{ id: dish.imageId }} alt="" className="size-20 shrink-0 rounded-md" /> : null}
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-semibold">{dish.name}</span>
                {dish.description ? <span className="mt-0.5 block text-sm leading-relaxed text-muted">{dish.description}</span> : null}
              </span>
              <span
                className={`mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-sm ${
                  isPicked ? 'border-basil bg-basil text-on-basil' : 'border-line'
                }`}
                aria-hidden="true"
              >
                {isPicked ? '✓' : ''}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
