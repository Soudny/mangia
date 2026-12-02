import { z } from 'zod';

export type ArchiveInfo = { date: string; url: string; updated: string | null };

const LIST_TIMEOUT_MS = 30_000;

const ArchiveList = z.object({
  archives: z.array(
    z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      url: z.url(),
      updated: z.string().nullish(),
    }),
  ),
});

export async function latestArchive(listUrl: string, fetchImpl: typeof fetch = fetch): Promise<ArchiveInfo | null> {
  const response = await fetchImpl(listUrl, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(LIST_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Archive list answered ${response.status}`);
  const parsed = ArchiveList.safeParse(await response.json());
  if (!parsed.success) throw new Error('Archive list has an unexpected shape');
  const [newest] = [...parsed.data.archives].sort((a, b) => b.date.localeCompare(a.date));
  return newest ? { date: newest.date, url: newest.url, updated: newest.updated ?? null } : null;
}
