import { useT } from '@/shared/i18n/use-i18n';
import { MethodText } from './method-text';
import type { StepPhotoActions } from './step-photos';

type Props = { instructions: string; photoActions?: StepPhotoActions };

export function RecipeMethod({ instructions, photoActions }: Props) {
  const t = useT();
  return (
    <section aria-label={t('versions.method')}>
      <h3 className="mb-2 font-semibold">{t('versions.method')}</h3>
      <MethodText instructions={instructions} photoActions={photoActions} />
    </section>
  );
}
