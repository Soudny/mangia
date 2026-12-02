import { useErrorText } from '../errors/use-error-text';
import { Alert } from './alert';

type Props = { error: unknown };

export function ErrorAlert({ error }: Props) {
  const errorText = useErrorText();
  if (!error) return null;
  return <Alert>{errorText(error)}</Alert>;
}
