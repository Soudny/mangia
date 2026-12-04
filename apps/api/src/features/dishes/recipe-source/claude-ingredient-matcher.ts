import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import type { CookLanguage } from '@mangia/contracts/dishes';
import { AppConfig } from '../../../shared/config/app-config.js';
import { RecipeImportNotSetUpError, RecipeImportUnavailableError } from '../../../shared/errors/app-error.js';
import { catalogueLines } from '../domain/catalogue.js';
import { isEmptyCatalogue, type IngredientToMatch, type MatchContext, type MatchVerdict } from '../domain/ingredient-matching.js';
import { IngredientMatcher } from './ingredient-matcher.js';

const TIMEOUT_MS = 60_000;

const Matches = z.object({
  matches: z.array(
    z.object({
      index: z.number().int().describe('The number of the recipe ingredient.'),
      existing: z.string().nullable().describe('Key of what the cook has that is clearly the same thing (e.g. "i12"), or null.'),
      possible: z.array(z.string()).describe('Keys of up to 3 other things the cook has that it may be, most likely first.'),
      name: z.string().describe("What to call it in the cook's list, in the cook's language."),
    }),
  ),
});

const SYSTEM = `You match the ingredients of a recipe to a home cook's own list of ingredients and components, so the cook never ends up with the same thing twice under different names.

- The recipe and the cook's list may be in different languages, usually Croatian and English. Match across languages, synonyms, regional names, singular and plural, and spelling: "garlic" is "Češnjak", "chickpeas" is "Slanutak", "spring onions" is "Mladi luk", "plain flour" is "Glatko brašno", "paprika" is "Slatka paprika (mljevena)" but not "Crvena paprika" (the vegetable).
- An item of the cook's list may give the other names it goes by after "also:", usually its Croatian and English names ("i7: Kikiriki maslac (also: Peanut butter)"). Match against those too.
- Set "existing" to the key of the item that is clearly the same thing to buy or make. A form of it the recipe asks for still matches ("garlic cloves" and "Češnjak", "canned tomatoes" and "Pelati"). Different products do not ("butter" is not "Maslinovo ulje", "cream" is not "Kiselo vrhnje").
- Put in "possible" the keys of items it may well be when you are not sure (for "cream": "Vrhnje za kuhanje" and "Slatko vrhnje"), most likely first, at most 3. Leave it empty when nothing is close. Never repeat the "existing" key there.
- An ingredient may match a component and the other way round (store-bought "Pesto" and a homemade pesto component): use whichever is the same thing.
- Set "name" to what the item is called in the cook's list: the matched item's name, or for something new the plain thing to buy, in the language most of the cook's items are named in, written the way they write theirs (capitalisation, singular or plural). When the cook has no items, use the app's language. Keep the name as it is when it already is in that language.
- Answer for every recipe ingredient, with its number.`;

const LANGUAGE_NAMES: Record<CookLanguage, string> = { hr: 'Croatian', en: 'English' };

const ingredientLine = ({ index, name, note, isComponent }: IngredientToMatch) =>
  `${String(index)}: ${name}${note ? ` (${note})` : ''}${isComponent ? ' [made at home]' : ''}`;

function promptFor(ingredients: readonly IngredientToMatch[], { catalogue, language }: MatchContext): string {
  const list = isEmptyCatalogue(catalogue)
    ? 'The cook has no ingredients or components yet.'
    : `The cook's list:\n<cookbook>\n${catalogueLines(catalogue).join('\n')}\n</cookbook>`;
  const app = language ? `The cook uses the app in ${LANGUAGE_NAMES[language]}.\n\n` : '';
  return `${app}${list}\n\nThe recipe's ingredients:\n<recipe>\n${ingredients.map(ingredientLine).join('\n')}\n</recipe>`;
}

@Injectable()
export class ClaudeIngredientMatcher extends IngredientMatcher {
  private readonly client: Anthropic | null;
  private readonly model: string;

  constructor(config: AppConfig) {
    super();
    this.model = config.recipeImportModel;
    const apiKey = config.env.ANTHROPIC_API_KEY;
    this.client = apiKey ? new Anthropic({ apiKey, timeout: TIMEOUT_MS }) : null;
  }

  async match(ingredients: readonly IngredientToMatch[], context: MatchContext): Promise<MatchVerdict[]> {
    if (!this.client) throw new RecipeImportNotSetUpError();
    if (ingredients.length === 0) return [];
    const response = await this.client.beta.messages.parse({
      model: this.model,
      max_tokens: 8000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM,
      messages: [{ role: 'user', content: promptFor(ingredients, context) }],
      output_config: { effort: 'low', format: betaZodOutputFormat(Matches) },
    });
    if (!response.parsed_output) throw new RecipeImportUnavailableError();
    return response.parsed_output.matches;
  }
}
