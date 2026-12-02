import type { ChoiceRecords, ChoiceSnapshot, OptionRecord, Winner } from '@mangia/contracts/lab';

export type MatchupForRecords = {
  winner: Winner;
  a: readonly ChoiceSnapshot[];
  b: readonly ChoiceSnapshot[];
};

type SlotTally = { slotName: string; options: Map<string, OptionRecord> };

const refKey = (choice: ChoiceSnapshot) => `${choice.ref.type}:${String(choice.ref.id)}`;

const slotKey = (slotName: string) => slotName.trim().toLowerCase();

const byStanding = (left: OptionRecord, right: OptionRecord) =>
  right.wins - left.wins || left.losses - right.losses || left.ref.name.localeCompare(right.ref.name);

function tallyFor(slots: Map<string, SlotTally>, slotName: string, choice: ChoiceSnapshot): OptionRecord {
  const key = slotKey(slotName);
  const slot = slots.get(key) ?? { slotName, options: new Map<string, OptionRecord>() };
  slots.set(key, slot);
  const record = slot.options.get(refKey(choice)) ?? { ref: choice.ref, wins: 0, losses: 0, draws: 0 };
  slot.options.set(refKey(choice), record);
  return record;
}

function score(winner: Winner, a: OptionRecord, b: OptionRecord): void {
  if (winner === 'draw') {
    a.draws++;
    b.draws++;
    return;
  }
  const [won, lost] = winner === 'a' ? [a, b] : [b, a];
  won.wins++;
  lost.losses++;
}

function tallyMatchup(slots: Map<string, SlotTally>, matchup: MatchupForRecords): void {
  const bBySlot = new Map(matchup.b.map((choice) => [slotKey(choice.slotName), choice]));
  for (const a of matchup.a) {
    const b = bBySlot.get(slotKey(a.slotName));
    if (!b || refKey(a) === refKey(b)) continue;
    score(matchup.winner, tallyFor(slots, a.slotName, a), tallyFor(slots, a.slotName, b));
  }
}

export function optionRecords(matchups: readonly MatchupForRecords[]): ChoiceRecords[] {
  const slots = new Map<string, SlotTally>();
  for (const matchup of matchups) tallyMatchup(slots, matchup);
  return [...slots.values()]
    .map((slot) => ({ slotName: slot.slotName, options: [...slot.options.values()].sort(byStanding) }))
    .sort((left, right) => left.slotName.localeCompare(right.slotName));
}
