import { z } from 'zod';
import { Ref } from '../cookbook/index.js';

/**
 * Says an ingredient or component can be had either way, bought or made: pairs it with its counterpart of the same
 * name, creating that counterpart when the cook has none. Answers with the counterpart's id.
 */
export const PairStoreBoughtCommand = z.object({
  ref: Ref,
  /** The name of the first version of a component created for an ingredient. */
  versionName: z.string().trim().min(1).max(120).default('Original'),
});
export type PairStoreBoughtCommand = z.infer<typeof PairStoreBoughtCommand>;
