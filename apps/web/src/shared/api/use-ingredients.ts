import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { IngredientListItem } from '@mangia/contracts/ingredients';
import { api } from './api-client';
import { ingredientKeys } from './query-keys';

export const useIngredients = () =>
  useQuery({ queryKey: ingredientKeys.list(), queryFn: () => api.get('/ingredients', z.array(IngredientListItem)) });
