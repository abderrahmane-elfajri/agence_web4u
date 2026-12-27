import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const root = process.cwd();

const files = [];
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (['dist', 'node_modules', 'WORK', '.publish-agence-web4u-20260802', '.vscode', '.git', 'assets'].includes(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (entry.name.endsWith('.html') && !['404.html', 'thank-you.html'].includes(entry.name)) {
      files.push(path);
    }
  }
}
await walk(root);

const entriesMap = new Map();

for (const filePath of files) {
  const html = await readFile(filePath, 'utf8');
  const fileStat = await stat(filePath);
  const lastmod = fileStat.mtime.toISOString().slice(0, 10);

  // Skip if noindex
  if (/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html)) continue;

  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  if (!canonicalMatch) continue;
  const loc = canonicalMatch[1];

  if (entriesMap.has(loc)) continue;

  const alternates = [];
  for (const match of html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"/gi)) {
    alternates.push({ hreflang: match[1], href: match[2] });
  }

  let priority = '0.7';
  let changefreq = 'weekly';

  if (loc === 'https://agenceweb4u.com/' || loc === 'https://agenceweb4u.com/en/' || loc === 'https://agenceweb4u.com/ar/' || loc.endsWith('/index.html')) {
    priority = loc === 'https://agenceweb4u.com/' ? '1.0' : '0.9';
    changefreq = 'weekly';
  } else if (loc.includes('creation-site-web-casablanca') || loc.includes('agence-marketing-digital-casablanca')) {
    priority = '0.9';
    changefreq = 'weekly';
  } else if (loc.includes('services.html') || loc.includes('offres.html') || loc.includes('portfolio.html') || loc.includes('contact.html')) {
    priority = '0.9';
    changefreq = 'weekly';
  } else if (loc.includes('etude-cas-')) {
    priority = '0.85';
    changefreq = 'monthly';
  } else if (loc.includes('blog.html') || loc.includes('insights/')) {
    priority = '0.8';
    changefreq = 'weekly';
  } else if (loc.includes('about.html')) {
    priority = '0.8';
    changefreq = 'monthly';
  } else if (loc.includes('privacy.html') || loc.includes('terms.html')) {
    priority = '0.3';
    changefreq = 'monthly';
  }

  entriesMap.set(loc, {
    loc,
    lastmod,
    priority,
    changefreq,
    alternates
  });
}

const entries = Array.from(entriesMap.values());

// Sort entries: root first, then by priority descending, then loc
entries.sort((a, b) => {
  if (a.loc === 'https://agenceweb4u.com/') return -1;
  if (b.loc === 'https://agenceweb4u.com/') return 1;
  const pDiff = parseFloat(b.priority) - parseFloat(a.priority);
  if (pDiff !== 0) return pDiff;
  return a.loc.localeCompare(b.loc);
});

let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`;

for (const entry of entries) {
  xml += `  <url>\n`;
  xml += `    <loc>${entry.loc}</loc>\n`;
  xml += `    <lastmod>${entry.lastmod}</lastmod>\n`;
  xml += `    <changefreq>${entry.changefreq}</changefreq>\n`;
  xml += `    <priority>${entry.priority}</priority>\n`;
  for (const alt of entry.alternates) {
    xml += `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}"/>\n`;
  }
  xml += `  </url>\n`;
}

xml += `</urlset>\n`;

await writeFile(join(root, 'sitemap.xml'), xml);
console.log(`Generated sitemap.xml with ${entries.length} unique canonical URLs, multilingual alternates, and dynamic file lastmod dates.`);

