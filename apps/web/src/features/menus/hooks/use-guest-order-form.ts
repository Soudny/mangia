import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import type { MessageKey } from '@/shared/i18n/translate';
import { PlaceGuestOrderCommand } from '@mangia/contracts/menus';
import { usePlaceGuestOrder } from '../api/use-place-guest-order';
import { readGuestName, storeGuestName } from '../model/guest-name-storage';
import { guestOrderErrorKey } from '../model/guest-order-error';

const GuestDetails = PlaceGuestOrderCommand.pick({ guestName: true, note: true });
type FormValues = z.input<typeof GuestDetails>;
type GuestDetails = z.output<typeof GuestDetails>;

type Options = { slug: string; dishIds: number[]; onSent: (guestName: string) => void };

export function useGuestOrderForm({ slug, dishIds, onSent }: Options) {
  const placeOrder = usePlaceGuestOrder(slug);
  const form = useForm<FormValues, unknown, GuestDetails>({
    resolver: zodResolver(GuestDetails),
    defaultValues: { guestName: readGuestName(), note: '' },
  });

  const submit = form.handleSubmit((details) => {
    placeOrder.mutate(
      { ...details, dishIds },
      {
        onSuccess: () => {
          storeGuestName(details.guestName);
          onSent(details.guestName);
        },
      },
    );
  });

  const hasInvalidDetails = Object.keys(form.formState.errors).length > 0;
  const serverErrorKey: MessageKey | null = placeOrder.error ? guestOrderErrorKey(placeOrder.error) : null;
  return {
    register: form.register,
    submit,
    isSending: placeOrder.isPending,
    errorKey: hasInvalidDetails ? 'guest.nameRequired' : serverErrorKey,
  };
}
