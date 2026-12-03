import { useT } from '@/shared/i18n/use-i18n';
import { groupByCourse } from '@mangia/contracts/cookbook';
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
  const t = useT();
  const flow = useGuestOrderFlow();
  if (flow.thankedName !== null) return <GuestThanks guestName={flow.thankedName} onOrderAgain={flow.orderAgain} />;
  return (
    <div className="min-h-dvh bg-paper pb-28">
      <GuestMenuHeader name={menu.name} description={menu.description} />
      <main className="mx-auto max-w-lg px-4">
        {groupByCourse(menu.dishes).map((group) => (
          <section key={group.course ?? 'other'} className="mb-8">
            {group.course ? <h2 className="mb-2 text-center text-lg font-bold text-basil">{t(`courses.${group.course}`)}</h2> : null}
            <GuestDishList dishes={group.items} picked={flow.picked} onToggle={flow.toggle} />
          </section>
        ))}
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
