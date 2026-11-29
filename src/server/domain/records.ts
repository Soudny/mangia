import type { ChoiceRecords, ChoiceSnapshot, OptionRecord, Winner } from '../../shared/lab.js';

export interface MatchupForRecords {
  winner: Winner;
  a: readonly ChoiceSnapshot[];
  b: readonly ChoiceSnapshot[];
}

const refKey = (c: ChoiceSnapshot) => `${c.ref.type}:${c.ref.id}`;

/**
 * Win/loss/draw counts per choice option, derived from matchups.
 *
 * A matchup only counts for a choice when the two cooks used different options
 * in it. Choices are matched by name, case-insensitively. Records are evidence
 * shown next to the tiers, not an automatic ranking.
 */
export function optionRecords(matchups: readonly MatchupForRecords[]): ChoiceRecords[] {
  const slots = new Map<string, { slotName: string; options: Map<string, OptionRecord> }>();

  const record = (slotKey: string, slotName: string, choice: ChoiceSnapshot): OptionRecord => {
    let slot = slots.get(slotKey);
    if (!slot) {
      slot = { slotName, options: new Map() };
      slots.set(slotKey, slot);
    }
    let rec = slot.options.get(refKey(choice));
    if (!rec) {
      rec = { ref: choice.ref, wins: 0, losses: 0, draws: 0 };
      slot.options.set(refKey(choice), rec);
    }
    return rec;
  };

  for (const m of matchups) {
    const bBySlot = new Map(m.b.map((c) => [c.slotName.trim().toLowerCase(), c]));
    for (const a of m.a) {
      const slotKey = a.slotName.trim().toLowerCase();
      const b = bBySlot.get(slotKey);
      if (!b || refKey(a) === refKey(b)) continue;
      const ra = record(slotKey, a.slotName, a);
      const rb = record(slotKey, a.slotName, b);
      if (m.winner === 'draw') {
        ra.draws++;
        rb.draws++;
      } else if (m.winner === 'a') {
        ra.wins++;
        rb.losses++;
      } else {
        rb.wins++;
        ra.losses++;
      }
    }
  }

  return [...slots.values()]
    .map((s) => ({
      slotName: s.slotName,
      options: [...s.options.values()].sort((x, y) => y.wins - x.wins || x.losses - y.losses || x.ref.name.localeCompare(y.ref.name)),
    }))
    .sort((x, y) => x.slotName.localeCompare(y.slotName));
}
