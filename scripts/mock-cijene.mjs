// A small stand-in for the Cijene API, for local development and endpoint checks.
// Usage: node scripts/mock-cijene.mjs [port]   (then CIJENE_API_URL=http://localhost:<port> CIJENE_API_KEY=dev)
import { createServer } from 'node:http';

const port = Number(process.argv[2] ?? 4010);
const DATE = '2026-11-27';

// [ean, brand, name, quantity, unit, { chain: price }]
const FIXTURES = [
  ['3850101000011', 'Dukat', 'Gouda 400 g', '400', 'g', { konzum: '4.99', spar: '5.29', kaufland: '4.79' }],
  ['3850101000028', 'K Plus', 'Gouda', '400', 'g', { konzum: '3.49' }],
  ['3850101000035', 'Milbona', 'Gouda', '400', 'g', { lidl: '3.29' }],
  ['3850101000042', 'Zvijezda', 'Maslinovo ulje ekstra djevičansko 1 l', '1', 'l', { konzum: '9.99', lidl: '8.49', spar: '10.49' }],
  ['3850101000059', 'Barilla', 'Spaghetti n.5 500 g', '500', 'g', { konzum: '1.89', lidl: '1.79', kaufland: '1.69', spar: '1.99' }],
  ['3850101000066', 'Podravka', 'Pelati rajčica 400 g', '400', 'g', { konzum: '1.29', kaufland: '1.19', lidl: '0.99' }],
  ['3850101000073', null, 'Bosiljak svježi 30 g', '30', 'g', { konzum: '1.49', spar: '1.59' }],
  ['3850101000080', 'Parmareggio', 'Parmigiano Reggiano 200 g', '200', 'g', { konzum: '5.99', spar: '5.49', kaufland: '6.29' }],
  ['3850101000097', null, 'Pinjoli 100 g', '100', 'g', { spar: '4.99', kaufland: '4.49' }],
  ['3850101000103', null, 'Češnjak 3 kom', '3', 'kom', { konzum: '0.89', lidl: '0.79', kaufland: '0.85' }],
  ['3850101000110', 'Dukat', 'Mlijeko 2,8% m.m. 1 l', '1', 'l', { konzum: '1.15', lidl: '0.99', studenac: '1.19' }],
  ['3850101000127', 'Jaja', 'Jaja L 10 kom', '10', 'kom', { konzum: '2.99', lidl: '2.69', kaufland: '2.79' }],
  ['3850101000134', 'Podravka', 'Brašno glatko T-550 1 kg', '1', 'kg', { konzum: '0.99', lidl: '0.89', kaufland: '0.85', spar: '1.09' }],
  ['3850101000141', 'Gavrilović', 'Pancetta 100 g', '100', 'g', { konzum: '2.49', spar: '2.79' }],
];

const products = FIXTURES.map(([ean, brand, name, quantity, unit, prices]) => ({
  ean,
  brand,
  name,
  quantity,
  unit,
  prices,
}));

function toApi(p, chains) {
  return {
    ean: p.ean,
    brand: p.brand,
    name: p.name,
    quantity: p.quantity,
    unit: p.unit,
    chains: Object.entries(p.prices)
      .filter(([chain]) => !chains || chains.includes(chain))
      .map(([chain, price]) => ({
        chain,
        code: `${chain}-${p.ean.slice(-4)}`,
        name: p.name,
        brand: p.brand,
        category: null,
        unit: p.unit,
        quantity: p.quantity,
        min_price: price,
        max_price: price,
        avg_price: price,
        price_date: DATE,
      })),
  };
}

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!/^Bearer \S+/.test(req.headers.authorization ?? '')) return send(res, 401, { detail: 'Not authenticated' });
  const chains = url.searchParams.get('chains')?.split(',').filter(Boolean) ?? null;
  console.log(`[mock-cijene] ${req.method} ${url.pathname}${url.search}`);

  if (url.pathname === '/v1/chains/') {
    return send(res, 200, { chains: ['konzum', 'lidl', 'kaufland', 'spar', 'studenac', 'zoocity', 'newchain'] });
  }
  if (url.pathname === '/v1/products/') {
    const q = (url.searchParams.get('q') ?? '').toLowerCase();
    const limit = Number(url.searchParams.get('limit') ?? 20);
    const words = q.split(/\s+/).filter(Boolean);
    const hits = products
      .filter((p) => words.every((w) => `${p.brand ?? ''} ${p.name}`.toLowerCase().includes(w)))
      .map((p) => toApi(p, chains))
      .filter((p) => p.chains.length > 0)
      .slice(0, limit);
    return send(res, 200, { products: hits });
  }
  const one = url.pathname.match(/^\/v1\/products\/([^/]+)\/$/);
  if (one) {
    const p = products.find((x) => x.ean === one[1]);
    return p ? send(res, 200, toApi(p, chains)) : send(res, 404, { detail: 'Product not found' });
  }
  if (url.pathname === '/v1/prices/') {
    const eans = url.searchParams.get('eans')?.split(',') ?? [];
    const store_prices = products
      .filter((p) => eans.includes(p.ean))
      .flatMap((p) =>
        Object.entries(p.prices)
          .filter(([chain]) => !chains || chains.includes(chain))
          .map(([chain, price]) => ({
            chain,
            ean: p.ean,
            price_date: DATE,
            regular_price: price,
            special_price: null,
            unit_price: null,
            best_price_30: price,
            anchor_price: null,
            available: true,
            special_sale_type: null,
            anchor_price_date: null,
            store: { chain_id: 1, code: `${chain}-001`, address: 'Ilica 1', city: 'Zagreb', lat: 45.81, lon: 15.97 },
          })),
      );
    return send(res, 200, { store_prices });
  }
  send(res, 404, { detail: 'Not found' });
}).listen(port, () => console.log(`[mock-cijene] listening on http://localhost:${port}`));
