import { z } from 'zod';
import { Chain, CHAIN_CODES, ChainCode } from '../chains/index.js';

export const SetPreferredChainsCommand = z.object({
  chains: z
    .array(ChainCode)
    .max(CHAIN_CODES.length)
    .transform((chains) => [...new Set(chains)]),
});
export type SetPreferredChainsCommand = z.infer<typeof SetPreferredChainsCommand>;

export const PreferredChains = z.object({
  selected: z.array(z.string()),
  effective: z.array(z.string()),
  isUsingAll: z.boolean(),
});
export type PreferredChains = z.infer<typeof PreferredChains>;

export const PreferredChainsDetails = PreferredChains.extend({ chains: z.array(Chain) });
export type PreferredChainsDetails = z.infer<typeof PreferredChainsDetails>;
