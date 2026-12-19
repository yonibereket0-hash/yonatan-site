import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { parse } from 'parse5';

const dir = 'dist/public';
const read = (f) => readFileSync(f, 'utf8');
const root = JSON.parse(read('vercel.json'));
const dist = JSON.parse(read('dist/vercel.json'));
for (const key of ['headers', 'rewrites', 'crons']) assert.deepEqual(root[key], dist[key]);
const paths = new Map(root.rewrites.map((r) => [r.source, r.destination]));
paths.set('/', '/index.html');
const origin = 'https://yonatan-site.vercel.app';
const external = new Set();
const checks = [];
const ids = new Map();
function collect(file, node) {
  const attrs = Object.fromEntries((node.attrs || []).map((a) => [a.name, a.value]));
  if (attrs.id) ids.get(file).add(attrs.id);
  if (node.tagName === 'img') assert.ok(attrs.width && attrs.height && attrs.decoding === 'async', attrs.src);
  for (const ref of [attrs.href, attrs.src, attrs['data-endpoint']]) {
    if (ref) checks.push([file, ref]);
  }
  for (const set of [attrs.srcset, attrs.imagesrcset]) {
    if (set) for (const src of set.split(',')) checks.push([file, src.trim().split(' ')[0]]);
  }
  for (const child of node.childNodes || []) collect(file, child);
  if (node.content) collect(file, node.content);
}
for (const file of readdirSync(dir)) {
  if (file.endsWith('.html')) {
    ids.set('/' + file, new Set());
    const html = read(dir + '/' + file);
    assert.equal(html.match(/<h1\b/g)?.length, 1, file);
    collect('/' + file, parse(html));
  }
  if (file.endsWith('.css'))
    for (const [, ref] of read(dir + '/' + file).matchAll(/url\(["']?([^'")]+)["']?\)/g))
      checks.push(['/' + file, ref]);
}
for (const { src } of JSON.parse(read(dir + '/site.webmanifest')).icons) checks.push(['/', src]);
for (const [, url] of read(dir + '/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)) checks.push(['/', url]);
for (const [file, ref] of checks) {
  const url = new URL(ref, origin + file);
  if (['tel:', 'mailto:'].includes(url.protocol)) continue;
  assert.equal(url.protocol, 'https:', ref);
  if (url.origin !== origin) {
    external.add(url.href);
    continue;
  }
  if (url.pathname === '/api/inquiry') {
    assert.ok(existsSync('dist/api/inquiry.mjs'));
    continue;
  }
  const target = paths.get(url.pathname) || url.pathname;
  assert.ok(existsSync(dir + target), file + ' → ' + ref);
  if (url.hash) assert.ok(ids.get(target)?.has(url.hash.slice(1)), file + ' → ' + ref);
}
for (const url of external) {
  // Messaging services can require a signed-in browser. Validate their number offline.
  if (url.startsWith('https://wa.me/')) {
    assert.match(url, /^https:\/\/wa\.me\/\d{8,15}$/);
    continue;
  }
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  await response.body?.cancel();
  assert.ok(response.ok, url + ' returned ' + response.status);
}
console.log('Checked ' + checks.length + ' references across ' + ids.size + ' pages.');
