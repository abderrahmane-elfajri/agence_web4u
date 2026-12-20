import { readFile, writeFile } from 'node:fs/promises';

// 1. Update index.html
{
  let html = await readFile('index.html', 'utf8');

  // Fix JSON-LD if needed
  if (!html.includes('"Print & Production"')) {
    html = html.replace('"Branding",', '"Branding",\n      "Print & Production",');
  }

  // Ensure clean services section in index.html
  const servicesBlock = `    <section class="section" id="services">
      <div class="container">
        <span class="badge" data-aos="fade-up">Our Expertise</span>
        <h2 class="section-title" data-aos="fade-up">Premium Digital Services Designed to Convert</h2>
        <p class="section-subtitle" data-aos="fade-up">From strategic branding to lead-focused ad campaigns, every solution is crafted to drive qualified traffic and sales for your business.</p>
        <div class="grid cards-3">
          <article class="glass-card" data-aos="fade-up">
            <div class="icon-pill">01</div>
            <h3>Website Creation</h3>
            <p>High-performance websites with premium UI/UX and conversion-first architecture.</p>
          </article>
          <article class="glass-card" data-aos="fade-up" data-aos-delay="80">
            <div class="icon-pill">02</div>
            <h3>SEO Optimization</h3>
            <p>Technical and content SEO strategies to rank your business on Google in Morocco.</p>
          </article>
          <article class="glass-card" data-aos="fade-up" data-aos-delay="130">
            <div class="icon-pill">03</div>
            <h3>Social Media Management</h3>
            <p>Content planning, visual production, and community engagement for brand growth.</p>
          </article>
          <article class="glass-card" data-aos="fade-up">
            <div class="icon-pill">04</div>
            <h3>Meta Ads</h3>
            <p>Performance-driven Facebook and Instagram campaigns with clear ROI tracking.</p>
          </article>
          <article class="glass-card" data-aos="fade-up" data-aos-delay="80">
            <div class="icon-pill">05</div>
            <h3>Branding</h3>
            <p>Powerful identity systems that communicate your value and build trust instantly.</p>
          </article>
          <article class="glass-card" data-aos="fade-up" data-aos-delay="130">
            <div class="icon-pill">06</div>
            <h3>Digital Marketing</h3>
            <p>Integrated growth plans combining content, paid ads, SEO, and CRO techniques.</p>
          </article>
          <article class="glass-card" data-aos="fade-up">
            <div class="icon-pill">07</div>
            <h3>Print & Production</h3>
            <p>Luxury business cards, flyers, brochures, roll-up banners, corporate stationery, and custom packaging.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section" id="why-us">
      <div class="container grid cards-2">
        <div>
          <span class="badge" data-aos="fade-right">Why Choose Us</span>
          <h2 class="section-title" data-aos="fade-right">A Boutique Agency Experience With International Quality</h2>
          <ul class="list-check" data-aos="fade-right" data-aos-delay="80">
            <li>Modern Design with premium user experience</li>
            <li>Fast Delivery with transparent project workflow</li>
            <li>SEO Optimized structure from day one</li>
            <li>Mobile Responsive across all devices</li>
            <li>Marketing Focused pages that generate leads</li>
          </ul>
        </div>
        <article class="glass-card" data-aos="fade-left">
          <h3>Performance and Trust at Scale</h3>
          <p>We combine creativity with data. Your website is built to look premium, load fast, and convert visitors into qualified prospects through strategic calls-to-action and frictionless contact flows.</p>
          <p class="small mt-1">Trilingual agency expertise: Full Arabic, French, and English support to connect with Moroccan and international clients.</p>
        </article>
      </div>
    </section>`;

  html = html.replace(/<section class="section" id="services">[\s\S]*?<section class="section" id="portfolio">/, `${servicesBlock}\n\n    <section class="section" id="portfolio">`);
  await writeFile('index.html', html);
}

// 2. Update fr/index.html
{
  let html = await readFile('fr/index.html', 'utf8');
  const servicesBlockFr = `    <section class="section" id="services">
      <div class="container">
        <span class="badge" data-aos="fade-up">Nos services</span>
        <h2 class="section-title" data-aos="fade-up">Solutions digitales premium conçues pour convertir</h2>
        <p class="section-subtitle" data-aos="fade-up">De la stratégie de marque aux campagnes publicitaires, chaque solution vise à générer des leads qualifiés et des ventes.</p>
        <div class="grid cards-3">
          <article class="glass-card" data-aos="fade-up"><div class="icon-pill">01</div><h3>Création de site web</h3><p>Sites haute performance avec UX premium et architecture orientée conversion.</p></article>
          <article class="glass-card" data-aos="fade-up" data-aos-delay="80"><div class="icon-pill">02</div><h3>SEO</h3><p>Stratégies techniques et contenu pour mieux ranker sur Google au Maroc.</p></article>
          <article class="glass-card" data-aos="fade-up" data-aos-delay="130"><div class="icon-pill">03</div><h3>Gestion des réseaux sociaux</h3><p>Planification, visuels et engagement pour renforcer votre marque.</p></article>
          <article class="glass-card" data-aos="fade-up"><div class="icon-pill">04</div><h3>Meta Ads</h3><p>Campagnes Facebook et Instagram axées sur la performance et le ROI.</p></article>
          <article class="glass-card" data-aos="fade-up" data-aos-delay="80"><div class="icon-pill">05</div><h3>Branding</h3><p>Identités visuelles premium qui transmettent votre valeur instantanément.</p></article>
          <article class="glass-card" data-aos="fade-up" data-aos-delay="130"><div class="icon-pill">06</div><h3>Marketing digital</h3><p>Approche intégrée combinant contenu, publicité, SEO et conversion.</p></article>
          <article class="glass-card" data-aos="fade-up"><div class="icon-pill">07</div><h3>Impression & Supports Print</h3><p>Cartes de visite luxe, flyers, dépliants, roll-ups, papeterie d'entreprise et packaging sur mesure.</p></article>
        </div>
      </div>
    </section>

    <section class="section" id="why-us">
      <div class="container grid cards-2">
        <div>
          <span class="badge" data-aos="fade-right">Pourquoi nous</span>
          <h2 class="section-title" data-aos="fade-right">Une expérience boutique avec une qualité internationale</h2>
          <ul class="list-check" data-aos="fade-right" data-aos-delay="80">
            <li>Design moderne et premium</li>
            <li>Livraison rapide et transparente</li>
            <li>Structure SEO dès le départ</li>
            <li>Parfaitement responsive mobile</li>
            <li>Pages pensées pour générer des leads</li>
          </ul>
        </div>
        <article class="glass-card" data-aos="fade-left">
          <h3>Performance et confiance</h3>
          <p>Nous allions création et données. Votre site est pensé pour être élégant, rapide et efficace dans la conversion des visiteurs.</p>
          <p class="small mt-1">Architecture prête pour l'arabe, le français et l'anglais.</p>
        </article>
      </div>
    </section>`;

  html = html.replace(/<section class="section">[\s\S]*?<section class="section" id="portfolio">/, `${servicesBlockFr}\n\n    <section class="section" id="portfolio">`);
  await writeFile('fr/index.html', html);
}

// 3. Update ar/index.html
{
  let html = await readFile('ar/index.html', 'utf8');
  const servicesBlockAr = `    <section class="section" id="services">
      <div class="container">
        <span class="badge" data-aos="fade-up">خدماتنا</span>
        <h2 class="section-title" data-aos="fade-up">حلول رقمية فاخرة مصممة للتحويل</h2>
        <p class="section-subtitle" data-aos="fade-up">من استراتيجية العلامة التجارية إلى الحملات الإعلانية، هدفنا توليد عملاء محتملين ومبيعات حقيقية.</p>
        <div class="grid cards-3">
          <article class="glass-card" data-aos="fade-up"><div class="icon-pill">01</div><h3>تصميم المواقع</h3><p>مواقع عالية الأداء مع تجربة مستخدم فاخرة وهيكلة تحويل واضحة.</p></article>
          <article class="glass-card" data-aos="fade-up" data-aos-delay="80"><div class="icon-pill">02</div><h3>تحسين محركات البحث</h3><p>استراتيجيات تقنية ومحتوى تساعدك على الظهور في Google بالمغرب.</p></article>
          <article class="glass-card" data-aos="fade-up" data-aos-delay="130"><div class="icon-pill">03</div><h3>إدارة السوشيال ميديا</h3><p>تخطيط المحتوى والمواد البصرية والتفاعل لتعزيز حضور العلامة.</p></article>
          <article class="glass-card" data-aos="fade-up"><div class="icon-pill">04</div><h3>إعلانات ميتا</h3><p>حملات فيسبوك وإنستغرام موجهة نحو الأداء وعائد الاستثمار.</p></article>
          <article class="glass-card" data-aos="fade-up" data-aos-delay="80"><div class="icon-pill">05</div><h3>الهوية البصرية</h3><p>هويات بصرية فاخرة تنقل قيمتك بشكل فوري وواضح.</p></article>
          <article class="glass-card" data-aos="fade-up" data-aos-delay="130"><div class="icon-pill">06</div><h3>التسويق الرقمي</h3><p>نهج متكامل يجمع بين المحتوى والإعلانات وSEO والتحويل.</p></article>
          <article class="glass-card" data-aos="fade-up"><div class="icon-pill">07</div><h3>خدمات الطباعة والمطبوعات</h3><p>بطاقات عمل فاخرة، فلايرات، بروشورات، رول أب، مطبوعات الشركات، وحلول التغليف المخصصة.</p></article>
        </div>
      </div>
    </section>

    <section class="section" id="why-us">
      <div class="container grid cards-2">
        <div>
          <span class="badge" data-aos="fade-right">لماذا نحن</span>
          <h2 class="section-title" data-aos="fade-right">تجربة بوتيك مع جودة عالمية</h2>
          <ul class="list-check" data-aos="fade-right" data-aos-delay="80">
            <li>تصميم حديث وفاخر</li>
            <li>تسليم سريع وشفاف</li>
            <li>هيكلة SEO من البداية</li>
            <li>متجاوب بالكامل على الجوال</li>
            <li>صفحات مصممة لتوليد العملاء</li>
          </ul>
        </div>
        <article class="glass-card" data-aos="fade-left">
          <h3>الأداء والثقة</h3>
          <p>نجمع بين الإبداع والبيانات. الموقع مبني ليكون أنيقا وسريعا وفعالا في تحويل الزوار إلى فرص حقيقية.</p>
          <p class="small mt-1">جاهز للعربية والفرنسية والإنجليزية.</p>
        </article>
      </div>
    </section>`;

  html = html.replace(/<section class="section">[\s\S]*?<section class="section" id="portfolio">/, `${servicesBlockAr}\n\n    <section class="section" id="portfolio">`);
  await writeFile('ar/index.html', html);
}

console.log('Homepage services grids updated with Print & Production card across EN, FR, and AR.');
