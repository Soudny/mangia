import type { Ref } from '@mangia/contracts/cookbook';
import type { ChoiceRecords, OptionRecord } from '@mangia/contracts/lab';

const sameSlot = (left: string, right: string) => left.trim().toLowerCase() === right.trim().toLowerCase();

export function findRecord(records: ChoiceRecords[] | undefined, slotName: string, ref: Ref | null): OptionRecord | undefined {
  if (!records || !ref) return undefined;
  const slot = records.find((record) => sameSlot(record.slotName, slotName));
  return slot?.options.find((option) => option.ref.type === ref.type && option.ref.id === ref.id);
}
