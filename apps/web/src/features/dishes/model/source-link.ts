/** A link shown short: its site and path, without `www.` and the query. */
export function shortLink(link: string): string {
  try {
    const url = new URL(link);
    const path = url.pathname.replace(/\/+$/, '');
    return `${url.hostname.replace(/^www\./, '')}${path}`;
  } catch {
    return link;
  }
}
