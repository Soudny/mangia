export const publicMenuUrl = (slug: string, origin: string = window.location.origin): string => `${origin}/m/${slug}`;

export const qrFileName = (menuName: string): string => `${menuName.replaceAll(/[^\p{L}\p{N}]+/gu, '-').toLowerCase() || 'menu'}-qr.svg`;
