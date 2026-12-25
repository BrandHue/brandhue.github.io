// Starts the real server and talks to it as an MCP client does. The site is replaced by a small local one,
// unless LIVE=1 is set: then the same checks run against brandhue.xyz.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const brand = (slug, name, industry, colors, aliases) => ({ slug, name, ...(aliases && { aliases }), industry, colors });
const brands = [
  brand('spotify', 'Spotify', 'Music', ['#1DB954', '#191414', '#FFFFFF']),
  brand('x', 'X', 'Social Media', ['#000000'], ['Twitter']),
  brand('cocacola', 'Coca-Cola', 'Food & Beverage', ['#ED1C16', '#FFFFFF']),
  brand('nodedotjs', 'Node.js', 'Web Development', ['#5FA04E']),
  brand('c', 'C', 'Programming Languages', ['#A8B9CC']),
  brand('cplusplus', 'C++', 'Programming Languages', ['#00599C']),
  brand('google', 'Google', 'Software', ['#4285F4', '#EA4335', '#FBBC05', '#34A853']),
  brand('googledrive', 'Google Drive', 'Productivity', ['#4285F4']),
];
let down = false;
const site = createServer((req, res) => {
  const slug = req.url.match(/^\/api\/brands\/(.+)\.json$/)?.[1];
  const row = brands.find((b) => b.slug === slug);
  const body = req.url === '/api/brands.json' ? { count: brands.length, brands } : row && { ...row, colors: row.colors.map((hex) => ({ hex })) };
  res.writeHead(down ? 503 : body ? 200 : 404).end(JSON.stringify(body ?? {}));
});

async function connect(options) {
  const env = { ...process.env, ...(!process.env.LIVE && { BRANDHUE_URL: `http://127.0.0.1:${site.address().port}` }) };
  const client = new Client({ name: 'test', version: '1.0.0' }, options);
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [fileURLToPath(new URL('../index.js', import.meta.url))], env }));
  return client;
}
let client;
const call = async (name, args) => {
  const { content, isError } = await client.callTool({ name, arguments: args });
  return isError ? { error: content[0].text } : JSON.parse(content[0].text);
};

before(async () => {
  await new Promise((done) => site.listen(0, '127.0.0.1', done));
  client = await connect();
});
after(async () => {
  await client.close();
  site.close();
});

test('lists its tools to clients on the old and the new protocol', async () => {
  const modern = await connect({ versionNegotiation: { mode: 'auto' } });
  for (const c of [client, modern]) {
    const { tools } = await c.listTools();
    assert.deepEqual(tools.map((t) => t.name).sort(), ['find_brands_by_color', 'get_brand_colors', 'search_brands']);
  }
  await modern.close();
});

test('finds a brand however its name is written', async () => {
  for (const [name, slug] of [['Spotify', 'spotify'], ['coca cola', 'cocacola'], ['Twitter', 'x'], ['nodejs', 'nodedotjs'], ['nodedotjs', 'nodedotjs'], ['C', 'c'], ['c++', 'cplusplus']])
    assert.equal((await call('get_brand_colors', { brand: name })).slug, slug, name);
  assert.equal((await call('get_brand_colors', { brand: 'Spotify' })).colors[0].hex, '#1DB954');
});

test('does not pass off another brand as the one that is missing', async () => {
  const { error } = await call('get_brand_colors', { brand: 'Google Zzyzx' });
  assert.match(error, /not on BrandHue.*google/);
  assert.match((await call('get_brand_colors', { brand: '???' })).error, /not on BrandHue/);
});

test('searches by name and industry', async () => {
  const google = await call('search_brands', { query: 'google', limit: 1 });
  assert.equal(google.brands[0].slug, 'google');
  assert.equal(google.brands.length, 1);
  assert.ok(google.total > 1);
  assert.ok((await call('search_brands', { industry: 'music' })).brands.every((b) => b.industry === 'Music'));
  assert.match((await call('search_brands', { industry: 'Zoo' })).error, /Food & Beverage/);
  assert.match((await call('search_brands', {})).error, /Give a query/);
});

test('finds brands by color', async () => {
  const r = await call('find_brands_by_color', { hex: '1db954' });
  assert.equal(r.hex, '#1DB954');
  assert.equal(r.brands[0].distance, 0);
  assert.ok(r.brands.some((b) => b.slug === 'spotify'));
  assert.ok((await call('find_brands_by_color', { hex: '#000' })).sameColor >= 1);
  assert.match((await call('find_brands_by_color', { hex: 'green' })).error, /HEX/);
});

test('says so when the site is down, and recovers', { skip: !!process.env.LIVE }, async () => {
  const fresh = await connect();
  const ask = () => fresh.callTool({ name: 'get_brand_colors', arguments: { brand: 'Spotify' } });
  down = true;
  const failed = await ask();
  assert.ok(failed.isError);
  assert.match(failed.content[0].text, /HTTP 503/);
  down = false;
  assert.ok(!(await ask()).isError);
  await fresh.close();
});
