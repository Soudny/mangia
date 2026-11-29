import { z } from 'zod';
import { idSchema, refSchema, type NamedRef } from './cookbook.js';

export const WINNERS = ['a', 'b', 'draw'] as const;
export type Winner = (typeof WINNERS)[number];

export const CRITERIA = ['taste', 'effort', 'cost', 'guests'] as const;
export type Criterion = (typeof CRITERIA)[number];

/** Which option was used for one choice, kept as a snapshot so history survives recipe edits. */
export interface ChoiceSnapshot {
  slotName: string;
  ref: NamedRef;
}

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

export const cookLogInputSchema = z.object({
  versionId: idSchema,
  cookedAt: isoDate,
  rating: z.coerce.number().int().min(1).max(5).nullish().transform((v) => v ?? null),
  notes: z.string().trim().max(5000).nullish().transform((v) => v || null),
  choices: z
    .array(z.object({ slotName: z.string().trim().min(1).max(60), ref: refSchema }))
    .max(50)
    .default([]),
});
export type CookLogInput = z.infer<typeof cookLogInputSchema>;

export const cookLogPatchSchema = cookLogInputSchema.pick({ cookedAt: true, rating: true, notes: true }).partial();
export type CookLogPatch = z.infer<typeof cookLogPatchSchema>;

export const matchupInputSchema = z
  .object({
    cookLogAId: idSchema,
    cookLogBId: idSchema,
    winner: z.enum(WINNERS),
    criteria: z
      .array(z.enum(CRITERIA))
      .max(CRITERIA.length)
      .default([])
      .transform((c) => [...new Set(c)]),
    notes: z.string().trim().max(5000).nullish().transform((v) => v || null),
  })
  .refine((m) => m.cookLogAId !== m.cookLogBId, { message: 'Pick two different cooks', path: ['cookLogBId'] });
export type MatchupInput = z.infer<typeof matchupInputSchema>;

export interface CookLog {
  id: number;
  dishId: number;
  dishName: string;
  versionId: number;
  versionName: string;
  cookedAt: string;
  rating: number | null;
  notes: string | null;
  choices: ChoiceSnapshot[];
}

export interface Matchup {
  id: number;
  dishId: number;
  cookLogAId: number;
  cookLogBId: number;
  winner: Winner;
  criteria: Criterion[];
  notes: string | null;
  createdAt: string;
}

export interface OptionRecord {
  ref: NamedRef;
  wins: number;
  losses: number;
  draws: number;
}

export interface ChoiceRecords {
  slotName: string;
  options: OptionRecord[];
}

export interface DishLab {
  dishId: number;
  dishName: string;
  cookLogs: CookLog[];
  matchups: Matchup[];
  records: ChoiceRecords[];
}
