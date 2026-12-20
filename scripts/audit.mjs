import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

const root = process.cwd();
const files = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (['dist', 'node_modules', 'WORK', '.publish-agence-web4u-20260802', '.vscode', '.git'].includes(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
}

await walk(root);

const results = [];
for (const file of files) {
  const rel = relative(root, file).replace(/\\/g, '/');
  const html = await readFile(file, 'utf8');
  const issues = [];
  
  if (!html.includes('<footer') && !rel.includes('404') && !rel.includes('thank-you')) issues.push('missing footer');
  if (!html.includes('whatsapp-float') && !rel.includes('404') && !rel.includes('thank-you')) issues.push('missing whatsapp-float');
  if (!html.includes('sticky-cta') && !rel.includes('404') && !rel.includes('thank-you') && !rel.includes('terms') && !rel.includes('privacy') && !rel.includes('insights')) issues.push('missing sticky-cta');
  if (!html.includes('assets/js/main.js') && !html.includes('assets/js/main.min.js')) issues.push('missing main.js script');
  if (html.includes('abderrahmane-elfajri')) issues.push('contains abderrahmane-elfajri github.io');
  if (html.includes('Version Francaise')) issues.push('contains Version Francaise placeholder');
  if (html.includes('النسخة العربية')) issues.push('contains النسخة العربية placeholder');
  if (!html.includes('rel="manifest"') && !rel.includes('404') && !rel.includes('terms') && !rel.includes('privacy') && !rel.includes('insights')) issues.push('missing manifest');
  if (!html.includes('apple-touch-icon') && !rel.includes('404') && !rel.includes('terms') && !rel.includes('privacy') && !rel.includes('insights')) issues.push('missing apple-touch-icon');
  
  // Check form action and fields
  if (html.includes('<form')) {
    if (html.includes('formsubmit.co') && !html.includes('script.google.com')) issues.push('uses formsubmit instead of script.google.com');
  }

  // Check language switcher
  if (html.includes('class="lang-switcher"')) {
    const activeMatch = html.match(/<a[^>]*class="[^"]*is-active[^"]*"[^>]*>([A-Z]{2})<\/a>/);
    if (!activeMatch) issues.push('lang-switcher missing active state');
  }

  if (issues.length) results.push({ file: rel, issues });
}

console.log(JSON.stringify(results, null, 2));

