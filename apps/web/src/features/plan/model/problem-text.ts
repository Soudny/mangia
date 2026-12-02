import type { TFunction } from '@/shared/i18n/translate';
import type { ResolveProblem } from '@mangia/contracts/plan';

export function problemText(t: TFunction, problem: ResolveProblem): string {
  switch (problem.code) {
    case 'noMainVersion': {
      return t('cook.problemNoMain', { dish: problem.dishName });
    }
    case 'loop': {
      return t('cook.problemLoop', { dish: problem.dishName });
    }
    case 'noUsableOption': {
      return t('cook.problemNoOption', { dish: problem.dishName, slot: problem.slotName ?? '' });
    }
  }
}
