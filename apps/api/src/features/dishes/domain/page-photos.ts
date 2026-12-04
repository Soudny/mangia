/** The photos a recipe page shows: of the finished dish, and of its steps where the page has them. */
export type PagePhotos = { dish: string | null; steps: { text: string; imageUrl: string }[] };

export const NO_PAGE_PHOTOS: PagePhotos = { dish: null, steps: [] };

const MAX_STEP_TEXT = 160;

type Json = unknown;

const isObject = (value: Json): value is Record<string, Json> => typeof value === 'object' && value !== null && !Array.isArray(value);

function asArray(value: Json): Json[] {
  if (Array.isArray(value)) return value;
  return value === undefined || value === null ? [] : [value];
}

const decodeEntities = (text: string) =>
  text
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&#x2F;', '/')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');

function webUrl(value: string, base: string): string | null {
  if (value.trim() === '') return null;
  try {
    const url = new URL(decodeEntities(value.trim()), base);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function urlOf(entry: Json): string | null {
  if (typeof entry === 'string') return entry;
  return isObject(entry) && typeof entry.url === 'string' ? entry.url : null;
}

function textOf(step: Record<string, Json>): string {
  if (typeof step.text === 'string') return step.text;
  return typeof step.name === 'string' ? step.name : '';
}

/** The first image of a schema.org `image`: a URL, an ImageObject, or a list of either. */
function imageOf(value: Json, base: string): string | null {
  for (const entry of asArray(value)) {
    const url = webUrl(urlOf(entry) ?? '', base);
    if (url) return url;
  }
  return null;
}

const isType = (node: Record<string, Json>, type: string) => asArray(node['@type']).includes(type);

/** Every object in the JSON-LD, so a Recipe is found inside a @graph or a list too. */
function* nodes(value: Json): Generator<Record<string, Json>> {
  for (const entry of asArray(value)) {
    if (!isObject(entry)) continue;
    yield entry;
    if (entry['@graph'] !== undefined) yield* nodes(entry['@graph']);
  }
}

function stepPhotos(instructions: Json, base: string): PagePhotos['steps'] {
  return asArray(instructions).flatMap((step): PagePhotos['steps'] => {
    if (!isObject(step)) return [];
    if (isType(step, 'HowToSection')) return stepPhotos(step.itemListElement, base);
    const imageUrl = imageOf(step.image, base);
    const text = textOf(step);
    return imageUrl ? [{ text: decodeEntities(text).replaceAll(/\s+/g, ' ').trim().slice(0, MAX_STEP_TEXT), imageUrl }] : [];
  });
}

function jsonLd(html: string): Json[] {
  const blocks = html.matchAll(/<script[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi);
  return [...blocks].flatMap((block) => {
    try {
      return [JSON.parse(block[1] ?? '') as Json];
    } catch {
      return [];
    }
  });
}

function metaImage(html: string, base: string): string | null {
  for (const tag of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attributes = tag[0];
    if (!/(?:property|name)\s*=\s*["'](?:og:image|og:image:url|twitter:image)["']/i.test(attributes)) continue;
    const content = /content\s*=\s*["']([^"']+)["']/i.exec(attributes)?.[1];
    const url = content ? webUrl(content, base) : null;
    if (url) return url;
  }
  return null;
}

/** Finds a page's photos in its structured recipe data (JSON-LD), falling back to its sharing image for the dish. */
export function pagePhotos(html: string, pageUrl: string): PagePhotos {
  for (const document of jsonLd(html)) {
    for (const node of nodes(document)) {
      if (!isType(node, 'Recipe')) continue;
      return { dish: imageOf(node.image, pageUrl) ?? metaImage(html, pageUrl), steps: stepPhotos(node.recipeInstructions, pageUrl) };
    }
  }
  return { dish: metaImage(html, pageUrl), steps: [] };
}

/** A YouTube video's thumbnail, which stands in for a photo of the dish. */
export function videoThumbnail(videoUrl: string): string | null {
  let url: URL;
  try {
    url = new URL(videoUrl);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(?:www|m|music)\./, '');
  let id: string | null = null;
  if (host === 'youtu.be') id = url.pathname.slice(1).split('/', 1)[0] ?? null;
  else if (host === 'youtube.com') id = url.searchParams.get('v') ?? /^\/(?:shorts|live|embed)\/([\w-]+)/.exec(url.pathname)?.[1] ?? null;
  return id && /^[\w-]{6,20}$/.test(id) ? `https://i.ytimg.com/vi/${id}/sddefault.jpg` : null;
}
