import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { meKeys } from '@/shared/api/query-keys';
import { I18nProvider } from '@/shared/i18n/i18n-provider';
import { storeLang } from '@/shared/i18n/stored-lang';
import { useI18n } from '@/shared/i18n/use-i18n';
import { server } from '@/shared/testing/msw-server';
import { useUserLang } from './use-user-lang';

type Props = { children: ReactNode };

const ME = { id: 'u1', email: 'cook@example.com', name: 'Cook', image: null };

/** A wrapper whose language can change, as the app's can (the shared one fixes it). */
function wrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  function Wrapper({ children }: Props) {
    return (
      <I18nProvider>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </I18nProvider>
    );
  }
  return Wrapper;
}

const render = () =>
  renderHook(
    () => {
      useUserLang(true);
      // Watches the account the hook loads, without loading it again.
      const me = useQuery({ queryKey: meKeys.me(), enabled: false });
      return { ...useI18n(), isLoaded: me.data !== undefined };
    },
    { wrapper: wrapper() },
  );

const serving = (lang: 'hr' | 'en' | null) => {
  const saved: unknown[] = [];
  server.use(
    http.get('/api/me', () => HttpResponse.json({ ...ME, lang })),
    http.put('/api/me/lang', async ({ request }) => {
      saved.push(await request.json());
      return new HttpResponse(null, { status: 204 });
    }),
  );
  return saved;
};

describe('useUserLang', () => {
  beforeEach(() => {
    storeLang('hr');
  });

  it('applies the language the cook picked before when they sign in', async () => {
    const saved = serving('en');
    const { result } = render();

    await waitFor(() => {
      expect(result.current.lang).toBe('en');
    });
    expect(saved).toEqual([]);
  });

  it('saves the app’s language for a cook who never picked one', async () => {
    const saved = serving(null);
    render();

    await waitFor(() => {
      expect(saved).toEqual([{ lang: 'hr' }]);
    });
  });

  it('saves the language when the cook switches it', async () => {
    const saved = serving('hr');
    const { result } = render();
    await waitFor(() => {
      expect(result.current.isLoaded).toBe(true);
    });

    act(() => {
      result.current.setLang('en');
    });

    await waitFor(() => {
      expect(saved).toEqual([{ lang: 'en' }]);
    });
  });
});
