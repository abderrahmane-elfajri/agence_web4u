import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const files = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (['dist', 'node_modules', 'WORK', '.publish-agence-web4u-20260802', '.vscode', '.git'].includes(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (entry.name.endsWith('.html')) files.push(path);
  }
}

await walk(root);

let updatedCount = 0;

for (const file of files) {
  let html = await readFile(file, 'utf8');
  const isArabic = /<html[^>]*\blang="ar"/i.test(html);

  const targetFontLink = isArabic
    ? '<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700&family=Tajawal:wght@500;700;800&display=swap" rel="stylesheet">'
    : '<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet">';

  let newHtml = html;
  if (/fonts\.googleapis\.com\/css2\?/i.test(html)) {
    newHtml = html.replace(
      /<link[^>]+href="https:\/\/fonts\.googleapis\.com\/css2\?[^"]+"[^>]*>/i,
      targetFontLink
    );
  } else {
    const preconnect = '<link rel="preconnect" href="https://fonts.googleapis.com">\n  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n  ';
    newHtml = html.replace(/<\/head>/i, `  ${preconnect}${targetFontLink}\n</head>`);
  }

  if (newHtml !== html) {
    await writeFile(file, newHtml);
    updatedCount++;
  }
}

console.log(`Optimized font loading across ${updatedCount} HTML files.`);

