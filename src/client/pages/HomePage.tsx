import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

export function HomePage() {
  const health = useQuery({
    queryKey: ['health'],
    queryFn: () => api.get<{ ok: boolean; database: string }>('/health'),
  });
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-3xl font-bold">Mangia</h1>
      <p className="mt-2 text-ink-soft">Your cookbook and shareable menu.</p>
      <p className="mt-6 text-sm">
        Server:{' '}
        {health.isPending ? '…' : health.data?.ok ? <span className="text-accent">database up</span> : <span className="text-danger">unreachable</span>}
      </p>
    </main>
  );
}
