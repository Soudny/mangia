/** Query parameters that only say where a click came from, not what the link shows. */
const TRACKING_PARAM = /^(?:utm_\w+|fbclid|gclid|dclid|msclkid|mc_[ce]id|igsh|igshid|si|feature|ref|ref_src|_ga|_gl)$/i;

/** A YouTube video's id, however its link is written (watch, shorts, live, embed, youtu.be), or null. */
function youtubeId(url: URL, host: string): string | null {
  if (host === 'youtu.be') return /^\/([\w-]+)/.exec(url.pathname)?.[1] ?? null;
  if (!/(?:^|\.)youtube\.com$/.test(host)) return null;
  if (url.pathname === '/watch') return url.searchParams.get('v');
  return /^\/(?:shorts|live|embed)\/([\w-]+)/.exec(url.pathname)?.[1] ?? null;
}

/**
 * A link in the form links are compared in, so the same recipe is recognised however its link was copied: without
 * `www.`, the fragment, tracking parameters or a trailing slash, with the rest of the query sorted, and a YouTube
 * video as its id. Null when it is not a link.
 */
export function sourceKey(link: string): string | null {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(?:www|m|mobile)\./, '');
  const video = youtubeId(url, host);
  if (video) return `youtube:${video}`;
  const params = [...url.searchParams].filter(([name]) => !TRACKING_PARAM.test(name)).sort(([a], [b]) => a.localeCompare(b));
  const query = new URLSearchParams(params).toString();
  const path = url.pathname.replace(/\/+$/, '');
  return `${host}${path}${query ? `?${query}` : ''}`;
}
