import { ErrorAlert } from '@/shared/ui/error-alert';
import { NewMenuFields } from '../components/new-menu-fields';
import { useCreateMenuForm } from '../hooks/use-create-menu-form';

type Props = { onCancel: () => void };

export function NewMenuPanel({ onCancel }: Props) {
  const { register, submit, canSubmit, error } = useCreateMenuForm();
  return (
    <NewMenuFields
      register={register}
      canSubmit={canSubmit}
      onSubmit={(event) => {
        void submit(event);
      }}
      onCancel={onCancel}
    >
      <ErrorAlert error={error} />
    </NewMenuFields>
  );
}
