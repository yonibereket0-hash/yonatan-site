import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { project, projects } from './projects.mjs';
import { routePages, detail } from './details.mjs';

const base = 'https://yonatan-site.vercel.app';
const root = fileURLToPath(new URL('.', import.meta.url));
const output = join(root, 'public');
const read = (file) => readFileSync(join(root, file), 'utf8');
const write = (file, data) => writeFileSync(join(output, file), data);
const template = read('index.html');
const contact = read('contact.html');
const analytics = false;
const author = { '@id': base + '/#yonatan' };
const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      ...author,
      name: 'Yonatan',
      jobTitle: 'Independent developer',
      email: 'yonibereket0@gmail.com',
      url: base + '/',
    },
    { '@type': 'WebSite', name: 'Yonatan', url: base + '/', author },
    {
      '@type': 'SoftwareApplication',
      name: projects[0].name,
      url: projects[0].live,
      description: projects[0].description,
      author,
    },
  ],
};

const pages = {
  '/': [],
  '/work': [
    'Work — Yonatan',
    'Explore Streamlane, a video platform for independent creators. See how I designed film discovery and memberships for desktop and mobile.',
    `<h1 class="work-title">Selected work</h1>${projects.map((p) => project(p)).join('')}`,
  ],
  '/start-a-project': [
    'Discuss your project — Yonatan',
    'Tell me about a website, app or bug. Send a project inquiry or reach me directly by email, phone or WhatsApp.',
    contact,
  ],
  '/inquiry-sent': ['Request sent — Yonatan', 'Project inquiry confirmation.', contact],
  '/404': [
    'Page not found — Yonatan',
    'This page could not be found.',
    `<section class="detail-hero missing"><h1>Page not found<span>.</span></h1><p>That address doesn’t lead to a page here.</p><a class="button" href="/">Back to home</a></section>`,
  ],
};
for (const [path, route] of Object.entries(routePages))
  pages[path] = [route[0].endsWith('Yonatan') ? route[0] : route[0] + ' — Yonatan', route[2], detail(route)];

mkdirSync(output, { recursive: true });
for (const file of [
  'assets',
  'styles.css',
  'studio.css',
  'script.js',
  'contact.js',
  'studio.js',
  'loop.js',
  'site.webmanifest',
  'robots.txt',
])
  cpSync(join(root, file), join(output, file), { recursive: true });
const urls = [];
for (const [path, [title, description, body]] of Object.entries(pages)) {
  const home = path === '/';
  const url = base + path;
  const privatePage = path === '/404' || path === '/inquiry-sent';
  const extra = [
    privatePage ? '<meta name="robots" content="noindex">' : `<meta property="og:url" content="${url}">`,
    home || path === '/work'
      ? `<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`
      : '',
    analytics ? '<script defer src="/_vercel/insights/script.js"></script>' : '',
  ].join('\n');
  let html = template.replace('</head>', extra + '\n</head>');
  if (home) html = html.replace('<!-- featured project -->', project(projects[0], true));
  else
    html = html
      .replace(/<!-- home assets -->[\s\S]*?<!-- end home assets -->/, '')
      .replace(' class="home-page"', '')
      .replace(/(<main [^>]*>)[\s\S]*?<\/main>/, (_, open) => open + body + '</main>')
      .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
      .replace(
        /((?:name="twitter:title"|property="og:title")\s+content=")[^"]*/g,
        (_, start) => start + title
      )
      .replace(
        /((?:name="(?:twitter:)?description"|property="og:description")\s+content=")[^"]*/g,
        (_, start) => start + description
      )
      .replace(/<link\s+rel="canonical"[^>]*>/, privatePage ? '' : `<link rel="canonical" href="${url}">`);
  if (path === '/start-a-project') html = html.replace(/<a class="header-cta"[^>]*>.*?<\/a>/, '');
  if (!privatePage) urls.push(`<url><loc>${url}</loc></url>`);
  write(home ? 'index.html' : path.slice(1) + '.html', html);
}
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`
);
