import { useT } from '../i18n/use-i18n';
import { errorText } from './error-text';

export function useErrorText() {
  const t = useT();
  return (error: unknown) => errorText(error, t);
}
