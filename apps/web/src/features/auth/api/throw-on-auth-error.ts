import { AuthFailure } from '../model/auth-failure';

type AuthClientError = { status: number; code?: string | undefined; message?: string | undefined };

export async function throwOnAuthError(call: Promise<{ error: AuthClientError | null }>): Promise<void> {
  const { error } = await call;
  if (error) throw new AuthFailure(error.status, error.code ?? '', error.message ?? '');
}
