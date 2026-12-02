import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';
import { CreateMatchupCommand, type CookLogDetails } from '@mangia/contracts/lab';
import { useCreateMatchup } from '../api/use-create-matchup';

type FormValues = z.input<typeof CreateMatchupCommand>;

export function useMatchupForm(cookLogs: readonly CookLogDetails[]) {
  const createMatchup = useCreateMatchup();
  const form = useForm<FormValues, unknown, CreateMatchupCommand>({
    resolver: zodResolver(CreateMatchupCommand),
    defaultValues: { cookLogAId: cookLogs[1]?.id, cookLogBId: cookLogs[0]?.id, winner: 'a', criteria: [], notes: '' },
  });
  const [cookLogAId, cookLogBId, winner] = useWatch({ control: form.control, name: ['cookLogAId', 'cookLogBId', 'winner'] });

  const submit = form.handleSubmit((command) => {
    createMatchup.mutate(command, {
      onSuccess: () => {
        form.resetField('criteria');
        form.resetField('notes');
      },
    });
  });

  return {
    register: form.register,
    winner,
    submit,
    hasInvalidInput: Object.keys(form.formState.errors).length > 0,
    canSubmit: Number(cookLogAId) !== Number(cookLogBId) && !createMatchup.isPending,
    error: createMatchup.error,
  };
}
