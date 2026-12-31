import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { INGREDIENT_CATEGORIES } from '@mangia/contracts/ingredients';
import { AppConfig } from '../config/app-config.js';
import { IngredientTranslator, type KnownName, type TranslatedName } from './ingredient-translator.js';

const TIMEOUT_MS = 45_000;
const MAX_NAME = 100;

const Translations = z.object({
  names: z.array(
    z.object({
      index: z.number().int().describe('The number of the ingredient.'),
      hr: z.string().describe('Its name in Croatian.'),
      en: z.string().describe('Its name in English.'),
      category: z.enum(INGREDIENT_CATEGORIES).describe('The part of the store it is found in.'),
    }),
  ),
});

const SYSTEM = `You name a home cook's grocery ingredients in Croatian and in English, so each can be found in recipes and in Croatian supermarkets in either language, and say which part of the supermarket each is in.

- Give the name a shopper would search for: "Češnjak" / "Garlic", "Glatko brašno" / "Plain flour", "Slatka paprika (mljevena)" / "Sweet paprika (ground)", "Kikiriki maslac" / "Peanut butter".
- Each ingredient comes with the language the cook named it in (hr or en): keep that name as it is for its language and translate it for the other.
- Keep brands, varieties and qualifiers ("Dukat Gouda" stays "Dukat Gouda" in both), and names used as they are in both languages ("Mozzarella", "Pesto").
- Write each name the way the cook wrote theirs: capitalised the same, singular or plural the same.
- Pick the category by where a Croatian supermarket shelves the ingredient as a home cook buys it:
  - produce: fresh fruit, vegetables, mushrooms and fresh herbs
  - bakery: bread, rolls, tortillas and other baked goods
  - meat: fresh meat, poultry and mince
  - fish: fresh fish and seafood
  - deli: ham, bacon, sausages, pâté, olives and antipasti from the counter
  - dairy: milk, cream, yoghurt, butter, cheese, eggs, and chilled fresh dough and pasta
  - grains: dry pasta, rice, polenta, couscous, dry beans and lentils, cereal
  - baking: flour, sugar, yeast, baking powder, cocoa, cooking chocolate, vanilla, gelatine
  - canned: tins and jars, such as passata, tinned tomatoes, beans, tuna, pickles
  - sauces: oil, vinegar, mustard, ketchup, mayonnaise, soy sauce, pesto, honey, jam and spreads
  - spices: salt, pepper, dried herbs, spices, stock cubes
  - snacks: nuts, seeds, dried fruit, biscuits, sweets, crisps
  - drinks: water, juice, coffee, tea, beer, wine and spirits, also when used for cooking
  - frozen: what is normally bought frozen
  - other: anything else, such as baking paper; only when nothing above fits
- Answer for every ingredient, with its number.`;

@Injectable()
export class ClaudeIngredientTranslator extends IngredientTranslator {
  private readonly client: Anthropic | null;
  private readonly model: string;

  constructor(config: AppConfig) {
    super();
    this.model = config.translationModel;
    const apiKey = config.env.ANTHROPIC_API_KEY;
    this.client = apiKey ? new Anthropic({ apiKey, timeout: TIMEOUT_MS }) : null;
  }

  get isConfigured(): boolean {
    return this.client !== null;
  }

  async translate(names: readonly KnownName[]): Promise<TranslatedName[]> {
    if (!this.client || names.length === 0) return names.map(({ name }) => ({ hr: name, en: name, category: null }));
    const response = await this.client.beta.messages.parse({
      model: this.model,
      max_tokens: 8000,
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: `<ingredients>\n${names.map(({ name, lang }, index) => `${String(index)} (${lang}): ${name}`).join('\n')}\n</ingredients>`,
        },
      ],
      output_config: { format: betaZodOutputFormat(Translations) },
    });
    const byIndex = new Map((response.parsed_output?.names ?? []).map((entry) => [entry.index, entry]));
    return names.map(({ name }, index) => {
      const found = byIndex.get(index);
      const clean = (value: string | undefined) => {
        const trimmed = value?.trim().slice(0, MAX_NAME) ?? '';
        return trimmed === '' ? name : trimmed;
      };
      return { hr: clean(found?.hr), en: clean(found?.en), category: found?.category ?? null };
    });
  }
}
