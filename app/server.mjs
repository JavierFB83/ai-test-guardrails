// Tiny product catalogue used as the system under test. No dependencies, data in memory.
// BUG=<name> switches on one known bug, so we can check that the tests notice it.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const page = new URL('./index.html', import.meta.url);
const seed = () => [
  { id: 1, name: 'Blue mug', price: 12 },
  { id: 2, name: 'Red mug', price: 9 },
  { id: 3, name: 'Desk lamp', price: 35 },
];

export function startApp({ port = 0, bug = '' } = {}) {
  let products = seed();
  const server = createServer(async (req, res) => {
    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    const json = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    if (pathname === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(await readFile(page));
    }
    if (pathname === '/api/reset' && req.method === 'POST') {
      products = seed();
      return json(200, products);
    }
    if (pathname === '/api/products' && req.method === 'GET') {
      const q = (searchParams.get('q') ?? '').toLowerCase();
      const found = products.filter((p) =>
        bug === 'search-ignored' ? true : p.name.toLowerCase().includes(q));
      return json(200, found);
    }
    const id = pathname.match(/^\/api\/products\/(\d+)$/)?.[1];
    const product = products.find((p) => p.id === Number(id));
    if (product && req.method === 'PUT') {
      let body = '';
      for await (const chunk of req) body += chunk;
      let price;
      try {
        price = JSON.parse(body).price;
      } catch {
        return json(400, { error: 'Invalid JSON' });
      }
      const valid = typeof price === 'number' && price > 0;
      if (!valid && bug !== 'negative-price') return json(400, { error: 'Price must be greater than 0' });
      if (bug === 'save-lost') return json(200, { ...product, price });
      if (bug === 'saves-all') products.forEach((p) => { p.price = price; });
      product.price = price;
      return json(200, product);
    }
    return json(404, { error: 'Not found' });
  });
  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () =>
      resolve({ url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await startApp({ port: Number(process.env.PORT ?? 4173), bug: process.env.BUG });
  console.log(`Catalogue running at ${url}${process.env.BUG ? ` with bug "${process.env.BUG}"` : ''}`);
}
