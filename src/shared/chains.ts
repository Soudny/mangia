/** Store chains users can pick from. Codes match the Cijene API. */
export type ChainGroup = 'major' | 'regional' | 'drugstore';

export interface Chain {
  code: string;
  name: string;
  group: ChainGroup;
}

export const CHAINS: readonly Chain[] = [
  { code: 'konzum', name: 'Konzum', group: 'major' },
  { code: 'lidl', name: 'Lidl', group: 'major' },
  { code: 'kaufland', name: 'Kaufland', group: 'major' },
  { code: 'spar', name: 'Spar', group: 'major' },
  { code: 'plodine', name: 'Plodine', group: 'major' },
  { code: 'tommy', name: 'Tommy', group: 'major' },
  { code: 'studenac', name: 'Studenac', group: 'major' },
  { code: 'eurospin', name: 'Eurospin', group: 'major' },
  { code: 'ktc', name: 'KTC', group: 'major' },
  { code: 'metro', name: 'Metro', group: 'major' },
  { code: 'trgocentar', name: 'Trgocentar', group: 'regional' },
  { code: 'zabac', name: 'Žabac', group: 'regional' },
  { code: 'vrutak', name: 'Vrutak', group: 'regional' },
  { code: 'ribola', name: 'Ribola', group: 'regional' },
  { code: 'ntl', name: 'NTL', group: 'regional' },
  { code: 'boso', name: 'Boso', group: 'regional' },
  { code: 'brodokomerc', name: 'Brodokomerc', group: 'regional' },
  { code: 'lorenco', name: 'Lorenco', group: 'regional' },
  { code: 'trgovina-krk', name: 'Trgovina Krk', group: 'regional' },
  { code: 'roto', name: 'Roto', group: 'regional' },
  { code: 'jadranka_trgovina', name: 'Jadranka Trgovina', group: 'regional' },
  { code: 'gavranovic', name: 'Gavranović', group: 'regional' },
  { code: 'branka', name: 'Branka', group: 'regional' },
  { code: 'djelo_vodice', name: 'Djelo Vodice', group: 'regional' },
  { code: 'bure', name: 'Bure', group: 'regional' },
  { code: 'dukat', name: 'Dukat', group: 'regional' },
  { code: 'stanic', name: 'Diskont Stanić', group: 'regional' },
  { code: 'stridon', name: 'Stridon', group: 'regional' },
  { code: 'pivac', name: 'Pivac', group: 'regional' },
  { code: 'dm', name: 'dm', group: 'drugstore' },
  { code: 'bipa', name: 'Bipa', group: 'drugstore' },
];

/** Known in the API but deliberately not offered (pet shops, newsstands). */
export const EXCLUDED_CHAINS: readonly string[] = ['zoocity', 'petcentar', 'inovine'];

export const CHAIN_CODES: readonly string[] = CHAINS.map((c) => c.code);

const byCode = new Map(CHAINS.map((c) => [c.code, c]));

export function chainName(code: string): string {
  return byCode.get(code)?.name ?? code;
}

export function isKnownChain(code: string): boolean {
  return byCode.has(code);
}
