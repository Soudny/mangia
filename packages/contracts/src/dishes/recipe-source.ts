import { z } from 'zod';

const SourceUrl = z
  .string()
  .trim()
  .max(2000)
  .pipe(z.url({ protocol: /^https?$/, error: 'Use a full http(s) link' }));

export const ReadRecipeSourceQuery = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('url'), url: SourceUrl }),
  z.object({ kind: z.literal('text'), text: z.string().trim().min(20).max(50_000) }),
]);
export type ReadRecipeSourceQuery = z.infer<typeof ReadRecipeSourceQuery>;

export const RecipeDraft = z.object({
  name: z.string(),
  description: z.string().nullable(),
  servings: z.number().int().positive().nullable(),
  instructions: z.string(),
});
export type RecipeDraft = z.infer<typeof RecipeDraft>;
