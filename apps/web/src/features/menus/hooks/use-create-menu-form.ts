import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router';
import type { z } from 'zod';
import { CreateMenuCommand } from '@mangia/contracts/menus';
import { useCreateMenu } from '../api/use-create-menu';

type FormValues = z.input<typeof CreateMenuCommand>;

const EMPTY: FormValues = { name: '', description: '' };

export function useCreateMenuForm() {
  const navigate = useNavigate();
  const createMenu = useCreateMenu();
  const form = useForm<FormValues, unknown, CreateMenuCommand>({ resolver: zodResolver(CreateMenuCommand), defaultValues: EMPTY });
  const name = useWatch({ control: form.control, name: 'name' });

  const submit = form.handleSubmit((command) => {
    createMenu.mutate(command, {
      onSuccess: ({ id }) => {
        void navigate(`/menus/${String(id)}`);
      },
    });
  });

  return { register: form.register, submit, canSubmit: name.trim().length > 0 && !createMenu.isPending, error: createMenu.error };
}
