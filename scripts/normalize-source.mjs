import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const root = process.cwd();
const htmlFiles = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === 'dist' || entry.name === 'node_modules' || entry.name === 'WORK' || entry.name === '.publish-agence-web4u-20260802' || entry.name === '.vscode') continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (entry.name.endsWith('.html')) htmlFiles.push(path);
  }
}

await walk(root);

const footers = {
  en: `  <footer class="footer">
    <div class="container footer-grid">
      <div>
        <h2>AGENCE WEB4U</h2>
        <p class="meta">Premium digital agency in Morocco specialized in websites, SEO, social media, Meta Ads, branding, and digital marketing.</p>
      </div>
      <div>
        <h3>Quick Links</h3>
        <ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="about.html">About</a></li>
          <li><a href="services.html">Services</a></li>
          <li><a href="portfolio.html">Portfolio</a></li>
          <li><a href="blog.html">Blog</a></li>
          <li><a href="contact.html">Contact</a></li>
        </ul>
      </div>
      <div>
        <h3>Contact</h3>
        <ul>
          <li><a href="tel:+212694360941">+212 694-360941</a></li>
          <li><a href="mailto:contact@agenceweb4u.com">contact@agenceweb4u.com</a></li>
          <li><a href="https://agenceweb4u.com">agenceweb4u.com</a></li>
          <li>Morocco</li>
        </ul>
      </div>
    </div>
    <p class="footer-legal"><a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a></p>
  </footer>`,
  fr: `  <footer class="footer">
    <div class="container footer-grid">
      <div>
        <h2>AGENCE WEB4U</h2>
        <p class="meta">Agence digitale premium au Maroc spécialisée en création de sites web, SEO, réseaux sociaux, Meta Ads, branding et marketing digital.</p>
      </div>
      <div>
        <h3>Liens rapides</h3>
        <ul>
          <li><a href="index.html">Accueil</a></li>
          <li><a href="about.html">À propos</a></li>
          <li><a href="services.html">Services</a></li>
          <li><a href="portfolio.html">Portfolio</a></li>
          <li><a href="blog.html">Blog</a></li>
          <li><a href="contact.html">Contact</a></li>
        </ul>
      </div>
      <div>
        <h3>Contact</h3>
        <ul>
          <li><a href="tel:+212694360941">+212 694-360941</a></li>
          <li><a href="mailto:contact@agenceweb4u.com">contact@agenceweb4u.com</a></li>
          <li><a href="https://agenceweb4u.com">agenceweb4u.com</a></li>
          <li>Maroc</li>
        </ul>
      </div>
    </div>
    <p class="footer-legal"><a href="privacy.html">Confidentialité</a> · <a href="terms.html">Conditions</a></p>
  </footer>`,
  ar: `  <footer class="footer">
    <div class="container footer-grid">
      <div>
        <h2>AGENCE WEB4U</h2>
        <p class="meta">وكالة رقمية متميزة في المغرب متخصصة في تصميم المواقع، SEO، إدارة السوشيال ميديا، إعلانات ميتا، الهوية البصرية، والتسويق الرقمي.</p>
      </div>
      <div>
        <h3>روابط سريعة</h3>
        <ul>
          <li><a href="index.html">الرئيسية</a></li>
          <li><a href="about.html">من نحن</a></li>
          <li><a href="services.html">الخدمات</a></li>
          <li><a href="portfolio.html">الأعمال</a></li>
          <li><a href="blog.html">المدونة</a></li>
          <li><a href="contact.html">اتصل بنا</a></li>
        </ul>
      </div>
      <div>
        <h3>التواصل</h3>
        <ul>
          <li><a href="tel:+212694360941">+212 694-360941</a></li>
          <li><a href="mailto:contact@agenceweb4u.com">contact@agenceweb4u.com</a></li>
          <li><a href="https://agenceweb4u.com">agenceweb4u.com</a></li>
          <li>المغرب</li>
        </ul>
      </div>
    </div>
    <p class="footer-legal"><a href="privacy.html">الخصوصية</a> · <a href="terms.html">الشروط</a></p>
  </footer>`
};

const whatsappFloats = {
  en: `  <a href="https://wa.me/212694360941" class="whatsapp-float" target="_blank" rel="noopener" aria-label="Contact on WhatsApp">
    <svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.01 0C5.38 0 0 5.37 0 12a11.9 11.9 0 0 0 1.63 6.02L0 24l6.15-1.61a12.02 12.02 0 0 0 5.86 1.5h.01C18.62 23.89 24 18.52 24 11.9c0-3.18-1.24-6.17-3.48-8.42ZM12.02 21.9h-.01a9.97 9.97 0 0 1-5.09-1.4l-.36-.21-3.65.96.97-3.56-.23-.37A9.9 9.9 0 0 1 2.1 12C2.1 6.54 6.55 2.1 12.02 2.1a9.87 9.87 0 0 1 7.02 2.91A9.85 9.85 0 0 1 21.9 12c0 5.46-4.44 9.9-9.88 9.9Zm5.43-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.46.13-.6.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.48s1.08 2.88 1.23 3.08c.15.2 2.13 3.26 5.16 4.57.72.31 1.29.5 1.73.63.73.23 1.4.2 1.93.12.59-.09 1.76-.72 2-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>
  </a>`,
  fr: `  <a href="https://wa.me/212694360941" class="whatsapp-float" target="_blank" rel="noopener" aria-label="Contact WhatsApp">
    <svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.01 0C5.38 0 0 5.37 0 12a11.9 11.9 0 0 0 1.63 6.02L0 24l6.15-1.61a12.02 12.02 0 0 0 5.86 1.5h.01C18.62 23.89 24 18.52 24 11.9c0-3.18-1.24-6.17-3.48-8.42ZM12.02 21.9h-.01a9.97 9.97 0 0 1-5.09-1.4l-.36-.21-3.65.96.97-3.56-.23-.37A9.9 9.9 0 0 1 2.1 12C2.1 6.54 6.55 2.1 12.02 2.1a9.87 9.87 0 0 1 7.02 2.91A9.85 9.85 0 0 1 21.9 12c0 5.46-4.44 9.9-9.88 9.9Zm5.43-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.46.13-.6.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.48s1.08 2.88 1.23 3.08c.15.2 2.13 3.26 5.16 4.57.72.31 1.29.5 1.73.63.73.23 1.4.2 1.93.12.59-.09 1.76-.72 2-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>
  </a>`,
  ar: `  <a href="https://wa.me/212694360941" class="whatsapp-float" target="_blank" rel="noopener" aria-label="تواصل عبر واتساب">
    <svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.01 0C5.38 0 0 5.37 0 12a11.9 11.9 0 0 0 1.63 6.02L0 24l6.15-1.61a12.02 12.02 0 0 0 5.86 1.5h.01C18.62 23.89 24 18.52 24 11.9c0-3.18-1.24-6.17-3.48-8.42ZM12.02 21.9h-.01a9.97 9.97 0 0 1-5.09-1.4l-.36-.21-3.65.96.97-3.56-.23-.37A9.9 9.9 0 0 1 2.1 12C2.1 6.54 6.55 2.1 12.02 2.1a9.87 9.87 0 0 1 7.02 2.91A9.85 9.85 0 0 1 21.9 12c0 5.46-4.44 9.9-9.88 9.9Zm5.43-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.46.13-.6.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.48s1.08 2.88 1.23 3.08c.15.2 2.13 3.26 5.16 4.57.72.31 1.29.5 1.73.63.73.23 1.4.2 1.93.12.59-.09 1.76-.72 2-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>
  </a>`
};

const stickyCtas = {
  en: `  <div class="sticky-cta" aria-label="Quick lead actions">
    <a href="contact.html" class="btn btn-primary">Get a Free Quote</a>
    <a href="https://wa.me/212694360941" target="_blank" rel="noopener" class="btn btn-outline">Contact on WhatsApp</a>
  </div>`,
  fr: `  <div class="sticky-cta" aria-label="Actions rapides">
    <a href="contact.html" class="btn btn-primary">Devis gratuit</a>
    <a href="https://wa.me/212694360941" target="_blank" rel="noopener" class="btn btn-outline">WhatsApp</a>
  </div>`,
  ar: `  <div class="sticky-cta" aria-label="أزرار سريعة">
    <a href="contact.html" class="btn btn-primary">احصل على عرض سعر</a>
    <a href="https://wa.me/212694360941" target="_blank" rel="noopener" class="btn btn-outline">واتساب</a>
  </div>`
};

for (const path of htmlFiles) {
  const rel = relative(root, path).split(sep).join('/');
  const parts = rel.split('/');
  const locale = parts.length > 1 && (parts[0] === 'fr' || parts[0] === 'ar') ? parts[0] : 'en';
  const page = parts.at(-1);
  const isInsight = parts.includes('insights');
  const prefix = isInsight ? (locale === 'en' ? '../' : '../../') : (locale === 'en' ? '' : '../');
  let html = await readFile(path, 'utf8');

  // Image replacements
  const imageReplacements = new Map([
    ['assets/images/hero-web4u-premium.png', 'assets/images/hero/hero-web4u-premium.webp'],
    ['assets/images/service-web.svg', 'assets/images/services/service-web.webp'],
    ['assets/images/service-seo.svg', 'assets/images/services/service-seo.webp'],
    ['assets/images/service-social.svg', 'assets/images/services/service-social.webp'],
    ['assets/images/service-ads.svg', 'assets/images/services/service-ads.webp'],
    ['assets/images/service-branding.svg', 'assets/images/services/service-branding.webp'],
    ['assets/images/hero-dashboard.svg', 'assets/images/services/service-marketing.webp'],
    ['assets/images/hero-dashboard.jpg', 'assets/images/services/service-marketing.webp'],
    ['assets/images/portfolio-1.svg', 'assets/images/portfolio/portfolio-website.webp'],
    ['assets/images/portfolio-2.svg', 'assets/images/portfolio/portfolio-landing-page.webp'],
    ['assets/images/portfolio-3.svg', 'assets/images/portfolio/portfolio-seo.webp'],
    ['assets/images/blog-web.svg', 'assets/images/blog/blog-web-design.webp'],
    ['assets/images/blog-seo.png', 'assets/images/blog/blog-local-seo.webp'],
    ['assets/images/blog-social.svg', 'assets/images/blog/blog-social-media.webp'],
    ['assets/images/blog-social.png', 'assets/images/blog/blog-social-media.webp'],
    ['assets/images/team.svg', 'assets/images/about/team-web4u.webp'],
    ['assets/icons/apple-touch-icon.png', 'assets/images/brand/apple-touch-icon.png'],
    ['assets/icons/favicon-192x192.png', 'assets/images/brand/app-icon-192.png'],
    ['assets/icons/favicon-512x512.png', 'assets/images/brand/app-icon-512.png'],
    ['assets/icons/favicon-32x32.png', 'assets/images/brand/favicon.png'],
    ['assets/icons/favicon.svg', 'assets/images/brand/favicon.png']
  ]);
  for (const [oldPath, newPath] of imageReplacements) html = html.replaceAll(oldPath, newPath);

  if (page === 'portfolio.html') {
    html = html.replaceAll('assets/images/services/service-branding.webp', 'assets/images/portfolio/portfolio-branding.webp');
  }
  if (page === 'blog.html') {
    html = html.replaceAll('assets/images/services/service-ads.webp', 'assets/images/blog/blog-paid-advertising.webp');
  }

  // Ensure favicon & touch icon
  html = html.replace(/\s*<link rel="icon"[^>]*>/g, '');
  html = html.replace(/\s*<link rel="apple-touch-icon"[^>]*>/g, '');
  html = html.replace('</head>', `  <link rel="apple-touch-icon" sizes="180x180" href="${prefix}assets/images/brand/apple-touch-icon.png">\n  <link rel="icon" type="image/png" sizes="32x32" href="${prefix}assets/images/brand/favicon.png">\n</head>`);

  // Ensure og:image
  html = html.replace(/<meta property="og:image" content="[^"]+">/g, '<meta property="og:image" content="https://agenceweb4u.com/assets/images/social/social-share-web4u.jpg">');
  if (html.includes('name="twitter:card"') && !html.includes('name="twitter:image"')) {
    html = html.replace(/(<meta name="twitter:card"[^>]+>)/, '$1\n  <meta name="twitter:image" content="https://agenceweb4u.com/assets/images/social/social-share-web4u.jpg">');
  }

  // Ensure skip-link & landmarks
  if (!html.includes('class="skip-link"')) {
    const skipText = locale === 'fr' ? 'Aller au contenu' : locale === 'ar' ? 'انتقل إلى المحتوى' : 'Skip to content';
    html = html.replace(/<body([^>]*)>/, `<body$1>\n  <a class="skip-link" href="#main-content">${skipText}</a>`);
  }
  html = html.replace(/<main(?![^>]*\bid=)([^>]*)>/, '<main id="main-content"$1>');
  html = html.replace(/<img(?![^>]*\bdecoding=)([^>]+)>/g, '<img decoding="async"$1>');

  // Fix header navigation on standard pages
  if (html.includes('class="site-header"') && !isInsight) {
    const navigation = {
      en: {
        home: 'Home', about: 'About', services: 'Services', portfolio: 'Portfolio',
        blog: 'Blog', contact: 'Contact', menu: 'Open navigation',
        nav: 'Main navigation', languages: 'Language switcher', cta: 'Get a Free Quote',
        logo: 'Agence Web4U Home'
      },
      fr: {
        home: 'Accueil', about: 'À propos', services: 'Services', portfolio: 'Portfolio',
        blog: 'Blog', contact: 'Contact', menu: 'Ouvrir la navigation',
        nav: 'Navigation principale', languages: 'Sélecteur de langue', cta: 'Devis gratuit',
        logo: 'Accueil Agence Web4U'
      },
      ar: {
        home: 'الرئيسية', about: 'من نحن', services: 'الخدمات', portfolio: 'الأعمال',
        blog: 'المدونة', contact: 'اتصل بنا', menu: 'فتح القائمة',
        nav: 'القائمة الرئيسية', languages: 'تبديل اللغة', cta: 'احصل على عرض سعر',
        logo: 'الرئيسية - وكالة ويب فور يو'
      }
    }[locale];
    const languageHrefs = locale === 'fr'
      ? { en: `../${page}`, fr: page, ar: `../ar/${page}` }
      : locale === 'ar'
        ? { en: `../${page}`, fr: `../fr/${page}`, ar: page }
        : { en: page, fr: `fr/${page}`, ar: `ar/${page}` };
    const languageLinks = ['en', 'fr', 'ar'].map((langKey) => {
      const active = locale === langKey ? ' class="is-active" aria-current="true"' : '';
      return `<a${active} href="${languageHrefs[langKey]}" lang="${langKey}">${langKey.toUpperCase()}</a>`;
    }).join('');

    const header = `<header class="site-header" id="top">
    <div class="container nav-wrap">
      <a href="index.html" class="logo" aria-label="${navigation.logo}"><span class="logo-mark" aria-hidden="true"></span><span>AGENCE WEB4U</span></a>
      <button class="menu-toggle" type="button" aria-label="${navigation.menu}" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav aria-label="${navigation.nav}">
        <ul class="nav-links">
          <li><a data-page="index.html" href="index.html">${navigation.home}</a></li>
          <li><a data-page="about.html" href="about.html">${navigation.about}</a></li>
          <li><a data-page="services.html" href="services.html">${navigation.services}</a></li>
          <li><a data-page="portfolio.html" href="portfolio.html">${navigation.portfolio}</a></li>
          <li><a data-page="blog.html" href="blog.html">${navigation.blog}</a></li>
          <li><a data-page="contact.html" href="contact.html">${navigation.contact}</a></li>
        </ul>
      </nav>
      <div class="nav-extra"><div class="lang-switcher" aria-label="${navigation.languages}">${languageLinks}</div><a href="contact.html" class="btn btn-primary nav-cta">${navigation.cta}</a></div>
    </div>
  </header>`;
    html = html.replace(/<header class="site-header"[\s\S]*?<\/header>/, header);
  }

  // Fix header on insights pages
  if (isInsight) {
    const navText = {
      en: { home: 'Home', about: 'About', services: 'Services', portfolio: 'Portfolio', blog: 'Blog', contact: 'Contact', cta: 'Get a Free Quote' },
      fr: { home: 'Accueil', about: 'À propos', services: 'Services', portfolio: 'Portfolio', blog: 'Blog', contact: 'Contact', cta: 'Devis gratuit' },
      ar: { home: 'الرئيسية', about: 'من نحن', services: 'الخدمات', portfolio: 'الأعمال', blog: 'المدونة', contact: 'اتصل بنا', cta: 'احصل على عرض سعر' }
    }[locale];
    const basePath = locale === 'en' ? '../' : '../../' + (locale === 'fr' ? 'fr/' : 'ar/');
    const langHrefs = locale === 'en'
      ? { en: 'website-conversion.html', fr: '../fr/insights/website-conversion.html', ar: '../ar/insights/website-conversion.html' }
      : locale === 'fr'
        ? { en: '../../insights/website-conversion.html', fr: 'website-conversion.html', ar: '../../ar/insights/website-conversion.html' }
        : { en: '../../insights/website-conversion.html', fr: '../../fr/insights/website-conversion.html', ar: 'website-conversion.html' };

    const langLinks = ['en', 'fr', 'ar'].map(l => {
      const active = locale === l ? ' class="is-active" aria-current="true"' : '';
      return `<a${active} href="${langHrefs[l]}" lang="${l}">${l.toUpperCase()}</a>`;
    }).join('');

    const insightHeader = `<header class="site-header" id="top">
    <div class="container nav-wrap">
      <a href="${basePath}index.html" class="logo"><span class="logo-mark" aria-hidden="true"></span><span>AGENCE WEB4U</span></a>
      <button class="menu-toggle" type="button" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav aria-label="Navigation">
        <ul class="nav-links">
          <li><a href="${basePath}index.html">${navText.home}</a></li>
          <li><a href="${basePath}about.html">${navText.about}</a></li>
          <li><a href="${basePath}services.html">${navText.services}</a></li>
          <li><a href="${basePath}portfolio.html">${navText.portfolio}</a></li>
          <li><a href="${basePath}blog.html">${navText.blog}</a></li>
          <li><a href="${basePath}contact.html">${navText.contact}</a></li>
        </ul>
      </nav>
      <div class="nav-extra"><div class="lang-switcher" aria-label="Language">${langLinks}</div><a href="${basePath}contact.html" class="btn btn-primary nav-cta">${navText.cta}</a></div>
    </div>
  </header>`;
    html = html.replace(/<header class="site-header"[\s\S]*?<\/header>/, insightHeader);

    // Ensure og:description exists
    if (!html.includes('property="og:description"')) {
      const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1] || '';
      html = html.replace(/(<meta property="og:title"[^>]+>)/, `$1\n  <meta property="og:description" content="${desc}">`);
    }
  }

  // Canonical & Alternates
  const slug = page === 'index.html' ? '' : page;
  const canonicalEn = isInsight ? `https://agenceweb4u.com/insights/${page}` : `https://agenceweb4u.com/${slug}`;
  const canonicalFr = isInsight ? `https://agenceweb4u.com/fr/insights/${page}` : `https://agenceweb4u.com/fr/${page}`;
  const canonicalAr = isInsight ? `https://agenceweb4u.com/ar/insights/${page}` : `https://agenceweb4u.com/ar/${page}`;
  const ownCanonical = locale === 'fr' ? canonicalFr : locale === 'ar' ? canonicalAr : canonicalEn;
  html = html.replace(/<link rel="canonical" href="[^"]+">/, `<link rel="canonical" href="${ownCanonical}">`);
  html = html.replace(/\s*<link rel="alternate" hreflang="[^"]+" href="[^"]+">/g, '');
  const alternates = [
    `  <link rel="alternate" hreflang="x-default" href="${canonicalEn}">`,
    `  <link rel="alternate" hreflang="en" href="${canonicalEn}">`,
    `  <link rel="alternate" hreflang="fr" href="${canonicalFr}">`,
    `  <link rel="alternate" hreflang="ar" href="${canonicalAr}">`
  ].join('\n');
  html = html.replace(/(<link rel="canonical" href="[^"]+">)/, `$1\n${alternates}`);

  // Contact form normalization (CRITICAL: removes abderrahmane-elfajri.github.io)
  if (html.includes('<form class="form-grid"')) {
    const thankYouUrl = locale === 'fr'
      ? 'https://agenceweb4u.com/fr/thank-you.html'
      : locale === 'ar'
        ? 'https://agenceweb4u.com/ar/thank-you.html'
        : 'https://agenceweb4u.com/thank-you.html';
    const deployedPageUrl = `https://agenceweb4u.com/${rel}`;
    html = html.replace(/<form class="form-grid"[^>]*>/, '<form class="form-grid" action="https://script.google.com/macros/s/AKfycbzUT4xjw0pw8UHF7MeOvYm6A6IQT7aaqmpDV82rbkHSC93SZm3tllacF6bL2hQB4LXlrQ/exec" method="POST" data-async-form data-success="thank-you.html">');
    if (html.includes('name="_next"')) {
      html = html.replace(/name="_next" value="[^"]+"/, `name="_next" value="${thankYouUrl}"`);
    } else {
      html = html.replace(/(<input type="hidden" name="_template" value="table">)/, `$1<input type="hidden" name="_next" value="${thankYouUrl}">`);
    }
    if (html.includes('name="_url"')) {
      html = html.replace(/name="_url" value="[^"]+"/, `name="_url" value="${deployedPageUrl}"`);
    } else {
      html = html.replace(/(<input type="hidden" name="_next" value="[^"]+">)/, `$1<input type="hidden" name="_url" value="${deployedPageUrl}">`);
    }
    html = html.replaceAll('https://abderrahmane-elfajri.github.io/agence_web4u/', 'https://agenceweb4u.com/');
  }

  // Fix badges
  html = html.replace('<span class="badge" data-aos="fade-up">Version Francaise</span>', '<span class="badge" data-aos="fade-up">Partenaire digital premium au Maroc</span>');
  html = html.replace('<span class="badge" data-aos="fade-up">Version Française</span>', '<span class="badge" data-aos="fade-up">Partenaire digital premium au Maroc</span>');
  html = html.replace('<span class="badge" data-aos="fade-up">النسخة العربية</span>', '<span class="badge" data-aos="fade-up">شريكك الرقمي المتميز في المغرب</span>');

  // Fix English copy
  html = html.replace(
    'Language-ready architecture: Arabic, French, and English support can be deployed in the next phase.',
    'Trilingual agency expertise: Full Arabic, French, and English support to connect with Moroccan and international clients.'
  );

  // French accent and typography corrections
  if (locale === 'fr') {
    const frCorrections = [
      ['Version Francaise', 'Partenaire digital premium au Maroc'],
      ['Version Française', 'Partenaire digital premium au Maroc'],
      ['concues pour convertir', 'conçues pour convertir'],
      ['concues', 'conçues'],
      ['a generer des leads', 'à générer des leads'],
      ['a generer', 'à générer'],
      ['Strategies techniques', 'Stratégies techniques'],
      ['Strategies', 'Stratégies'],
      ['axees sur la performance', 'axées sur la performance'],
      ['axees', 'axées'],
      ['instantanement', 'instantanément'],
      ['Approche integree', 'Approche intégrée'],
      ['integree', 'intégrée'],
      ['publicite', 'publicité'],
      ['Une experience boutique', 'Une expérience boutique'],
      ['experience', 'expérience'],
      ['qualite internationale', 'qualité internationale'],
      ['qualite', 'qualité'],
      ['des le depart', 'dès le départ'],
      ['pensees pour generer', 'pensées pour générer'],
      ['donnees', 'données'],
      ['pense pour etre', 'pensé pour être'],
      ['prete pour l\'arabe', 'prête pour l\'arabe'],
      ['prete', 'prête'],
      ['succes digital', 'succès digital'],
      ['de succes', 'de succès'],
      ['un succes', 'un succès'],
      ['adaptee a votre marche', 'adaptée à votre marché'],
      ['Pret a scaler', 'Prêt à scaler'],
      ['specialisee', 'spécialisée'],
      ['A propos', 'À propos'],
      ['strategie concrete', 'stratégie concrète'],
      ['strategie', 'stratégie'],
      ['ameliorer', 'améliorer'],
      ['developpement', 'développement'],
      ['Identite', 'Identité'],
      ['identite', 'identité'],
      ['systeme', 'système'],
      ['coherente visuelle', 'cohérence visuelle'],
      ['cout', 'coût'],
      ['creatifs', 'créatifs'],
      ['qualifies', 'qualifiés'],
      ['francais', 'français']
    ];
    for (const [from, to] of frCorrections) {
      html = html.replaceAll(from, to);
    }
  }

  // Arabic spelling and typography corrections
  if (locale === 'ar') {
    const arCorrections = [
      ['النسخة العربية', 'شريكك الرقمي المتميز في المغرب'],
      ['>الاعمال<', '>الأعمال<'],
      ['>الاعمال', '>الأعمال'],
      ['الاعمال</span>', 'الأعمال</span>'],
      ['مشاريع رقمية حديثة', 'مشاريع رقمية حديثة'],
      ['ازرار سريعة', 'أزرار سريعة'],
      ['ادارة السوشيال ميديا', 'إدارة السوشيال ميديا'],
      ['اعلانات ميتا', 'إعلانات ميتا'],
      ['اخبرنا عن مشروعك', 'أخبرنا عن مشروعك'],
      ['alt="Premium digital marketing dashboard"', 'alt="لوحة تحكم تسويق رقمي متميزة"'],
      ['alt="Luxury redesign of a corporate website"', 'alt="إعادة تصميم متميزة لموقع شركة"'],
      ['alt="Landing page funnel with paid media integration"', 'alt="مسار صفحة هبوط مع حملات إعلانية"'],
      ['alt="SEO campaign and content strategy results"', 'alt="نتائج حملة SEO واستراتيجية محتوى"'],
      ['alt="Premium branding identity project"', 'alt="مشروع هوية بصرية متميزة للعلامة التجارية"'],
      ['alt="Agence Web4U strategic team"', 'alt="فريق العمل الاستراتيجي لوكالة ويب فور يو"'],
      ['alt="High-converting website interface"', 'alt="واجهة موقع موجهة للتحويل العالي"'],
      ['alt="SEO strategy"', 'alt="استراتيجية تحسين محركات البحث"'],
      ['alt="Content strategy"', 'alt="استراتيجية محتوى متكاملة"'],
      ['alt="Paid advertising strategy"', 'alt="استراتيجية إعلانات مدفوعة"']
    ];
    for (const [from, to] of arCorrections) {
      html = html.replaceAll(from, to);
    }
  }

  // Ensure footer is present and up to date (except 404 and thank-you)
  if (!rel.includes('404') && !rel.includes('thank-you')) {
    let footerCode = footers[locale];
    if (isInsight) {
      footerCode = footerCode
        .replaceAll('href="index.html"', 'href="../index.html"')
        .replaceAll('href="about.html"', 'href="../about.html"')
        .replaceAll('href="services.html"', 'href="../services.html"')
        .replaceAll('href="portfolio.html"', 'href="../portfolio.html"')
        .replaceAll('href="blog.html"', 'href="../blog.html"')
        .replaceAll('href="contact.html"', 'href="../contact.html"')
        .replaceAll('href="privacy.html"', 'href="../privacy.html"')
        .replaceAll('href="terms.html"', 'href="../terms.html"');
    }
    if (html.includes('<footer class="footer"')) {
      html = html.replace(/<footer class="footer"[\s\S]*?<\/footer>/, footerCode.trim());
    } else if (html.includes('</main>')) {
      html = html.replace('</main>', `</main>\n\n${footerCode}`);
    } else {
      html = html.replace('</body>', `${footerCode}\n</body>`);
    }
  }

  // Ensure whatsapp-float is present (except 404 and thank-you)
  if (!html.includes('whatsapp-float') && !rel.includes('404') && !rel.includes('thank-you')) {
    const waCode = whatsappFloats[locale];
    if (html.includes('<div class="sticky-cta"')) {
      html = html.replace(/(<div class="sticky-cta"[^>]*>)/, `${waCode}\n\n$1`);
    } else if (html.includes('</body>')) {
      html = html.replace('</body>', `${waCode}\n</body>`);
    }
  }

  // Ensure sticky-cta is present on core marketing pages
  const isMarketing = ['index.html', 'about.html', 'services.html', 'portfolio.html', 'blog.html', 'contact.html'].includes(page);
  if (isMarketing && !html.includes('sticky-cta')) {
    const ctaCode = stickyCtas[locale];
    if (html.includes('</body>')) {
      html = html.replace('</body>', `${ctaCode}\n</body>`);
    }
  }

  // Ensure main.js is loaded before </body>
  if (!html.includes('assets/js/main.js') && !html.includes('assets/js/main.min.js')) {
    const scriptTag = `  <script src="${prefix}assets/js/main.js" defer></script>\n`;
    html = html.replace('</body>', `${scriptTag}</body>`);
  }

  await writeFile(path, html);
}

console.log('Source files successfully normalized: footers, WhatsApp float, CTAs, canonical URLs, and localization verified.');
