import { z } from 'zod';
import { optionalText } from '../common/index.js';
import { NamedRef, Ref, Tier } from '../cookbook/index.js';

const Quantity = z.coerce
  .number()
  .positive()
  .max(1_000_000)
  .nullish()
  .transform((value) => value ?? null);

const lineExtras = {
  quantity: Quantity,
  unit: optionalText(30),
  note: optionalText(200),
};

export const SlotName = z.string().trim().min(1).max(60);

export const ItemLineInput = z.object({ kind: z.literal('item'), ref: Ref, ...lineExtras });
export type ItemLineInput = z.infer<typeof ItemLineInput>;

export const SlotOptionInput = z.object({ ref: Ref, tier: Tier, note: optionalText(200) });
export type SlotOptionInput = z.infer<typeof SlotOptionInput>;

export const SlotLineInput = z.object({
  kind: z.literal('slot'),
  slotName: SlotName,
  ...lineExtras,
  options: z.array(SlotOptionInput).min(1).max(20),
});
export type SlotLineInput = z.infer<typeof SlotLineInput>;

export const LineInput = z.discriminatedUnion('kind', [ItemLineInput, SlotLineInput]);
export type LineInput = z.infer<typeof LineInput>;

const lineViewExtras = { quantity: z.number().nullable(), unit: z.string().nullable(), note: z.string().nullable() };

export const SlotOptionView = z.object({ ref: NamedRef, tier: Tier, note: z.string().nullable() });
export type SlotOptionView = z.infer<typeof SlotOptionView>;

export const LineView = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('item'), ref: NamedRef, ...lineViewExtras }),
  z.object({ kind: z.literal('slot'), slotName: z.string(), ...lineViewExtras, options: z.array(SlotOptionView) }),
]);
export type LineView = z.infer<typeof LineView>;
