import type { UseFormRegister } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import type { VersionMeta } from '../model/version-changes';

type Props = { register: UseFormRegister<VersionMeta> };

export function InstructionsField({ register }: Props) {
  const t = useT();
  return (
    <div>
      <label className="mb-2 block font-semibold" htmlFor="v-instructions">
        {t('versions.instructions')}
      </label>
      <textarea
        id="v-instructions"
        className="input min-h-40 font-[inherit] leading-relaxed"
        placeholder={t('versions.instructionsPlaceholder')}
        {...register('instructions')}
      />
      <p className="mt-1 text-xs text-muted">{t('timing.inMethodHelp')}</p>
      <p className="mt-1 text-xs text-muted">{t('photos.inMethodHelp')}</p>
    </div>
  );
}
