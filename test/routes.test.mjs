import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { parse } from 'parse5';
import { projects, project } from '../dist/projects.mjs';

for (const root of ['repo', 'dist']) {
  test(root + ' project serves standalone routes, CSP and genuine 404s', async (t) => {
    const config = JSON.parse(readFileSync(root === 'repo' ? 'vercel.json' : 'dist/vercel.json'));
    const server = spawn(process.execPath, ['server.js'], {
      env: { ...process.env, PORT: '0', SITE_ROOT: root },
      windowsHide: true,
    });
    t.after(() => server.kill());
    const [message] = await once(server.stdout, 'data');
    const origin = message.toString().trim().split(' ').at(-1);
    const titles = new Set(),
      descriptions = new Set();
    for (const path of [
      '/',
      '/work',
      '/about',
      '/process',
      '/product-scoping',
      '/product-development',
      '/start-a-project',
    ]) {
      const response = await fetch(origin + path);
      assert.equal(response.status, 200);
      for (const { key, value } of config.headers[0].headers) assert.equal(response.headers.get(key), value);
      const html = await response.text();
      assert.equal(html.includes('class="header-cta"'), path !== '/start-a-project', path);
      const head = parse(html)
        .childNodes.find((n) => n.tagName === 'html')
        .childNodes.find((n) => n.tagName === 'head');
      const tags = head.childNodes.map((n) => ({
        tag: n.tagName,
        text: n.childNodes?.[0]?.value,
        ...Object.fromEntries((n.attrs || []).map((a) => [a.name, a.value])),
      }));
      const find = (key, value) => tags.find((t) => t[key] === value);
      assert.equal(find('rel', 'canonical').href, 'https://yonatan-site.vercel.app' + path);
      for (const meta of [find('property', 'og:title'), find('name', 'twitter:title')])
        assert.equal(meta.content, find('tag', 'title').text);
      titles.add(find('tag', 'title').text);
      descriptions.add(find('name', 'description').content);
      if (path === '/' || path === '/work')
        assert.deepEqual(
          JSON.parse(find('type', 'application/ld+json').text)['@graph'].map((o) => o['@type']),
          ['Person', 'WebSite', 'SoftwareApplication']
        );
      assert.match(html, /mailto:yonibereket0@gmail.com/);
      assert.equal(html.includes('as="image"'), path === '/');
    }
    assert.equal(titles.size, 7);
    assert.equal(descriptions.size, 7);
    const missing = await fetch(origin + '/not-a-page');
    assert.equal(missing.status, 404);
    assert.match(await missing.text(), /Page not found/);
    assert.equal((await fetch(origin + '/api/inquiry.mjs')).status, 404);
  });
}
test('each project has its own heading, preview and beta link', () => {
  for (const p of projects) {
    const html = project(p);
    assert.ok(html.includes('id="' + p.slug + '-title"'));
    assert.ok(html.includes('href="' + p.live + '"'));
    assert.ok(html.split('simulated funds').length <= 2);
  }
});
