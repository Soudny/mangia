import type { RecipeDraft } from '@mangia/contracts/dishes';

/** What the recipe reader pulls out of a page or a pasted text, before it becomes a draft. */
export type RecipeExtraction = {
  isRecipe: boolean;
  problem: string | null;
  name: string;
  description: string | null;
  servings: number | null;
  ingredients: string[];
  steps: string[];
};

const MAX_NAME = 120;
const MAX_DESCRIPTION = 1000;
const MAX_INSTRUCTIONS = 20_000;
const MAX_SERVINGS = 1000;

const clean = (items: readonly string[]) => items.map((item) => item.trim()).filter((item) => item.length > 0);

const stripNumbering = (step: string) => step.replace(/^\s*(?:step\s*)?\d+[.)]\s*/i, '');

export function formatInstructions(ingredients: readonly string[], steps: readonly string[]): string {
  const sections: string[] = [];
  const items = clean(ingredients);
  if (items.length > 0) sections.push(items.map((item) => `- ${item}`).join('\n'));
  const method = clean(steps.map(stripNumbering));
  if (method.length > 0) sections.push(method.map((step, index) => `${index + 1}. ${step}`).join('\n'));
  return sections.join('\n\n').slice(0, MAX_INSTRUCTIONS);
}

const validServings = (servings: number | null) =>
  servings !== null && Number.isInteger(servings) && servings > 0 && servings <= MAX_SERVINGS ? servings : null;

export function toRecipeDraft(extraction: RecipeExtraction): RecipeDraft {
  const description = extraction.description?.trim().slice(0, MAX_DESCRIPTION) ?? '';
  return {
    name: extraction.name.trim().slice(0, MAX_NAME),
    description: description === '' ? null : description,
    servings: validServings(extraction.servings),
    instructions: formatInstructions(extraction.ingredients, extraction.steps),
  };
}

export const hasRecipe = (extraction: RecipeExtraction): boolean =>
  extraction.isRecipe && clean(extraction.steps).length + clean(extraction.ingredients).length > 0;
