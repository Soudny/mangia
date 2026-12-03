import { useT } from '@/shared/i18n/use-i18n';
import { MethodText } from './method-text';

type Props = { instructions: string };

export function RecipeMethod({ instructions }: Props) {
  const t = useT();
  return (
    <section aria-label={t('versions.method')}>
      <h3 className="mb-2 font-semibold">{t('versions.method')}</h3>
      <MethodText instructions={instructions} />
    </section>
  );
}
