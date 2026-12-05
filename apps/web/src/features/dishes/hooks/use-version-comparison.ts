import { useMemo, useState } from 'react';
import { useVersion } from '@/shared/api/use-version';
import type { VersionDetails } from '@mangia/contracts/dishes';
import { diffIngredients, diffMethod, hasDifferences } from '../model/version-diff';

/**
 * Compares a variation with the version it was copied from, as that version is now: for the recipe to highlight
 * what was added, changed or taken out. Null for a version that was not copied from one (or whose original is gone).
 */
export function useVersionComparison(version: VersionDetails) {
  const original = useVersion(version.parentVersionId);
  const [isShown, setIsShown] = useState(true);
  const comparison = useMemo(() => {
    if (!original.data) return null;
    const ingredients = diffIngredients(version.lines, original.data.lines);
    const method = diffMethod(version.instructions, original.data.instructions);
    return { originalName: original.data.name, ingredients, method, hasDifferences: hasDifferences(ingredients, method) };
  }, [original.data, version.lines, version.instructions]);
  if (!comparison) return null;
  const isHighlighted = isShown && comparison.hasDifferences;
  return {
    originalName: comparison.originalName,
    hasDifferences: comparison.hasDifferences,
    isShown,
    toggle: () => {
      setIsShown((shown) => !shown);
    },
    ingredients: isHighlighted ? { diff: comparison.ingredients, originalName: comparison.originalName } : null,
    method: isHighlighted ? { diff: comparison.method, originalName: comparison.originalName } : null,
  };
}
