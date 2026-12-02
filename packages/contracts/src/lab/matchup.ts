import { z } from 'zod';
import { Id, IsoDateTime } from '../common/index.js';
import { Notes } from './cook-log.js';

export const WINNERS = ['a', 'b', 'draw'] as const;
export const Winner = z.enum(WINNERS);
export type Winner = z.infer<typeof Winner>;

export const CRITERIA = ['taste', 'effort', 'cost', 'guests'] as const;
export const Criterion = z.enum(CRITERIA);
export type Criterion = z.infer<typeof Criterion>;

export const CreateMatchupCommand = z
  .object({
    cookLogAId: Id,
    cookLogBId: Id,
    winner: Winner,
    criteria: z
      .array(Criterion)
      .max(CRITERIA.length)
      .default([])
      .transform((criteria) => [...new Set(criteria)]),
    notes: Notes,
  })
  .refine((matchup) => matchup.cookLogAId !== matchup.cookLogBId, { error: 'Pick two different cooks', path: ['cookLogBId'] });
export type CreateMatchupCommand = z.infer<typeof CreateMatchupCommand>;

export const MatchupDetails = z.object({
  id: Id,
  dishId: Id,
  cookLogAId: Id,
  cookLogBId: Id,
  winner: Winner,
  criteria: z.array(Criterion),
  notes: z.string().nullable(),
  createdAt: IsoDateTime,
});
export type MatchupDetails = z.infer<typeof MatchupDetails>;
