import type { PublicMenu } from '@mangia/contracts/menus';
import { GuestDishList } from '../components/guest-dish-list';
import { GuestMenuHeader } from '../components/guest-menu-header';
import { GuestOrderBar } from '../components/guest-order-bar';
import { GuestThanks } from '../components/guest-thanks';
import { useGuestOrderFlow } from '../hooks/use-guest-order-flow';
import { pickedDishes } from '../model/picked-dishes';
import { OrderSheet } from './order-sheet';

type Props = { slug: string; menu: PublicMenu };

export function GuestOrdering({ slug, menu }: Props) {
  const flow = useGuestOrderFlow();
  if (flow.thankedName !== null) return <GuestThanks guestName={flow.thankedName} onOrderAgain={flow.orderAgain} />;
  return (
    <div className="min-h-dvh bg-paper pb-28">
      <GuestMenuHeader name={menu.name} description={menu.description} />
      <main className="mx-auto max-w-lg px-4">
        {menu.sections.map((section) => (
          <section key={section.name} className="mb-8">
            <h2 className="mb-2 text-center text-lg font-bold text-basil">{section.name}</h2>
            <GuestDishList dishes={section.dishes} picked={flow.picked} onToggle={flow.toggle} />
          </section>
        ))}
        {menu.unsectioned.length > 0 ? (
          <section className="mb-8">
            <GuestDishList dishes={menu.unsectioned} picked={flow.picked} onToggle={flow.toggle} />
          </section>
        ) : null}
      </main>
      {flow.picked.length > 0 && !flow.isReviewing ? <GuestOrderBar count={flow.picked.length} onOrder={flow.startReview} /> : null}
      {flow.isReviewing ? (
        <OrderSheet
          slug={slug}
          dishes={pickedDishes(menu, flow.picked)}
          onRemove={flow.remove}
          onClose={flow.stopReview}
          onSent={flow.finish}
        />
      ) : null}
    </div>
  );
}
