import { useController, type Control } from 'react-hook-form';
import { useT } from '@/shared/i18n/use-i18n';
import type { VersionMeta } from '../model/version-changes';
import { MethodEditor } from './method-editor';

type Props = { control: Control<VersionMeta> };

export function InstructionsField({ control }: Props) {
  const t = useT();
  const { field } = useController({ control, name: 'instructions' });
  return <MethodEditor id="v-instructions" label={t('versions.instructions')} value={field.value} onChange={field.onChange} />;
}
