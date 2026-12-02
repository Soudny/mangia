import { useT } from '@/shared/i18n/use-i18n';
import { ErrorAlert } from '@/shared/ui/error-alert';
import type { DishKind } from '@mangia/contracts/cookbook';
import { NewDishFields } from '../components/new-dish-fields';
import { useNewDishForm } from '../hooks/use-new-dish-form';

type Props = { kind: DishKind };

export function NewDishPanel({ kind }: Props) {
  const t = useT();
  const form = useNewDishForm(kind);
  if (!form.isOpen) {
    return (
      <button type="button" className="btn-primary mb-6" onClick={form.open}>
        {t(kind === 'dish' ? 'dishes.newDish' : 'dishes.newComponent')}
      </button>
    );
  }
  return (
    <NewDishFields
      register={form.register}
      hasDescription={kind === 'dish'}
      canSubmit={form.canSubmit}
      onSubmit={(event) => {
        void form.submit(event);
      }}
      onCancel={form.close}
    >
      <ErrorAlert error={form.error} />
    </NewDishFields>
  );
}
