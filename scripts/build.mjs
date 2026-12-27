import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { minify } from 'terser';
import CleanCSS from 'clean-css';

const root = process.cwd();
const dist = join(root, 'dist');
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

for (const name of ['assets', 'ar', 'en', 'insights']) await cp(join(root, name), join(dist, name), { recursive: true });
await rm(join(dist, 'assets/icons'), { recursive: true, force: true });
await rm(join(dist, 'assets/images/brand/main-logo.png'), { force: true });
const rootEntries = await readdir(root, { withFileTypes: true });
const rootFiles = rootEntries
  .filter((e) => e.isFile() && (e.name.endsWith('.html') || ['robots.txt', 'sitemap.xml', 'site.webmanifest', '.htaccess', '_headers'].includes(e.name)))
  .map((e) => e.name);
for (const name of rootFiles) {
  try { await cp(join(root, name), join(dist, name)); } catch (err) { if (err?.code !== 'ENOENT') throw err; }
}

const css = await readFile(join(root, 'assets/css/style.css'), 'utf8');
const cssResult = new CleanCSS({ level: 2 }).minify(css);
if (cssResult.errors.length) throw new Error(cssResult.errors.join('\n'));
await writeFile(join(root, 'assets/css/style.min.css'), cssResult.styles);
await writeFile(join(dist, 'assets/css/style.min.css'), cssResult.styles);

const js = await readFile(join(root, 'assets/js/main.js'), 'utf8');
const jsResult = await minify(js, { compress: true, mangle: true });
await writeFile(join(root, 'assets/js/main.min.js'), jsResult.code);
await writeFile(join(dist, 'assets/js/main.min.js'), jsResult.code);

const themeInit = await readFile(join(root, 'assets/js/theme-init.js'), 'utf8');
const themeInitResult = await minify(themeInit, { compress: true, mangle: true });
await writeFile(join(root, 'assets/js/theme-init.min.js'), themeInitResult.code);
await writeFile(join(dist, 'assets/js/theme-init.min.js'), themeInitResult.code);

const clay3d = await readFile(join(root, 'assets/js/clay-3d.js'), 'utf8');
const clay3dResult = await minify(clay3d, { compress: true, mangle: true });
await writeFile(join(root, 'assets/js/clay-3d.min.js'), clay3dResult.code);
await writeFile(join(dist, 'assets/js/clay-3d.min.js'), clay3dResult.code);

async function switchToMinified(dir) {
  const { readdir } = await import('node:fs/promises');
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await switchToMinified(path);
    else if (entry.name.endsWith('.html')) {
      const html = (await readFile(path, 'utf8'))
        .replace(/assets\/css\/style\.css/g, 'assets/css/style.min.css')
        .replace(/assets\/js\/main\.js/g, 'assets/js/main.min.js')
        .replace(/assets\/js\/theme-init\.js/g, 'assets/js/theme-init.min.js')
        .replace(/assets\/js\/clay-3d\.js/g, 'assets/js/clay-3d.min.js');
      await writeFile(path, html);
    }
  }
}
await switchToMinified(dist);
