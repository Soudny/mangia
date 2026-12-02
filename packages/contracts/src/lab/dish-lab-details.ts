import { z } from 'zod';
import { Id } from '../common/index.js';
import { NamedRef } from '../cookbook/index.js';
import { CookLogDetails } from './cook-log.js';
import { MatchupDetails } from './matchup.js';

export const OptionRecord = z.object({
  ref: NamedRef,
  wins: z.number().int(),
  losses: z.number().int(),
  draws: z.number().int(),
});
export type OptionRecord = z.infer<typeof OptionRecord>;

export const ChoiceRecords = z.object({ slotName: z.string(), options: z.array(OptionRecord) });
export type ChoiceRecords = z.infer<typeof ChoiceRecords>;

export const DishLabDetails = z.object({
  dishId: Id,
  dishName: z.string(),
  cookLogs: z.array(CookLogDetails),
  matchups: z.array(MatchupDetails),
  records: z.array(ChoiceRecords),
});
export type DishLabDetails = z.infer<typeof DishLabDetails>;

export const DishLabParams = z.object({ dishId: Id });
export type DishLabParams = z.infer<typeof DishLabParams>;
