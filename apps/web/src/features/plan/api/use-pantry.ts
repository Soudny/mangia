import { useQuery } from '@tanstack/react-query';
import { api } from '@/shared/api/api-client';
import { planKeys } from '@/shared/api/query-keys';
import { PantryDetails } from '@mangia/contracts/plan';

export const usePantry = () => useQuery({ queryKey: planKeys.pantry(), queryFn: () => api.get('/pantry', PantryDetails) });
