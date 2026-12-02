import { z } from 'zod';
import { Id, IsoDateTime } from '../common/index.js';

export const ORDER_STATUSES = ['new', 'seen', 'done'] as const;
export const OrderStatus = z.enum(ORDER_STATUSES);
export type OrderStatus = z.infer<typeof OrderStatus>;

export const ListOrdersQuery = z.object({ status: OrderStatus.optional() });
export type ListOrdersQuery = z.infer<typeof ListOrdersQuery>;

export const SetOrderStatusCommand = z.object({ status: OrderStatus });
export type SetOrderStatusCommand = z.infer<typeof SetOrderStatusCommand>;

export const GuestOrderListItem = z.object({
  id: Id,
  menuId: Id,
  menuName: z.string(),
  guestName: z.string(),
  note: z.string().nullable(),
  status: OrderStatus,
  createdAt: IsoDateTime,
  items: z.array(z.object({ dishId: Id.nullable(), dishName: z.string() })),
});
export type GuestOrderListItem = z.infer<typeof GuestOrderListItem>;

export const NewOrderCount = z.object({ new: z.number().int() });
export type NewOrderCount = z.infer<typeof NewOrderCount>;
