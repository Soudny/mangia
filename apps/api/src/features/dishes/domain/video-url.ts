const VIDEO_PATHS: { host: RegExp; path: RegExp }[] = [
  { host: /^(?:www\.|m\.|music\.)?youtube\.com$/, path: /^\/(?:watch|shorts\/|live\/|embed\/)/ },
  { host: /^youtu\.be$/, path: /^\/[\w-]+/ },
  { host: /^(?:www\.|m\.)?tiktok\.com$/, path: /\/video\/|^\/t\// },
  { host: /^v[mt]\.tiktok\.com$/, path: /^\/\w+/ },
  { host: /^(?:www\.)?instagram\.com$/, path: /^\/(?:[\w.]+\/)?(?:reels?|p|tv)\// },
  { host: /^(?:www\.|m\.|web\.)?facebook\.com$/, path: /^\/(?:watch|reel\/|share\/[rv]\/|[\w.]+\/videos\/)/ },
  { host: /^fb\.watch$/, path: /^\/\w+/ },
];

/** Whether a link points at a single video whose transcript we can fetch, rather than a recipe page or a channel. */
export function isVideoUrl(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  const host = parsed.hostname.toLowerCase();
  return VIDEO_PATHS.some((video) => video.host.test(host) && video.path.test(parsed.pathname));
}
