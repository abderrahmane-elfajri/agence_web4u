import { readFile, writeFile } from 'node:fs/promises';

const locales = {
  en: {
    file: 'services.html',
    serviceSchemaName: 'Web Design & Digital Marketing Services Morocco',
    catalogSchemaName: 'Web & Digital Packages Morocco',
    webEyebrow: 'Website packages', webTitle: 'Choose the right level of web presence.', webIntro: 'Clear packages for Moroccan businesses that need a high-converting, mobile-ready website.',
    popular: 'Most popular', from: 'From', monthly: '/ month', select: 'Choose this pack',
    webService: 'website',
    shopService: 'website',
    socialService: 'social',
    comboService: 'allinone',
    customService: 'digital',
    web: [
      ['Mini', '1,990 DH', 'Start quickly with a professional online presence.', ['One-page website — 5 sections', 'Mobile-responsive design', 'WhatsApp and contact form', 'Google Maps and social links', 'Basic SEO setup', '1 revision round', 'Delivery in 5–7 days']],
      ['Essential', '3,490 DH', 'The ideal choice for a growing small business in Morocco.', ['Showcase website — up to 4 pages', 'Custom professional design', 'Gallery and service presentation', 'WhatsApp and contact form', 'Google Maps and basic SEO', '2 revision rounds', 'Delivery in 7–12 days'], true],
      ['Pro', '5,900 DH', 'A complete presence designed to attract and convert more clients.', ['Professional website — 7 pages', 'French and Arabic versions', 'Quote request form', 'Google Analytics setup', 'Local SEO and performance', '3 revision rounds', '30 days of support']]
    ],
    shopEyebrow: 'E-commerce package', shopTitle: 'Launch a clear online shop ready to sell.', shopPrice: '6,900 DH', shopText: 'For small shops and sellers in Morocco who want to receive orders online.', shopFeatures: ['Professional responsive design', 'Up to 20 products', 'Categories and product pages', 'Shopping cart', 'Direct WhatsApp ordering', 'Price and stock management', 'Basic SEO', 'Store-management training'], shopNote: 'Online payment, advanced delivery and specific functionality are quoted separately.',
    printEyebrow: 'Print & Production', printTitle: 'A simple structure to choose your print materials faster.', printIntro: 'All our print production is custom-made. Pricing depends on the specific project, dimensions, materials, finishes, and quantities.',
    quotePrice: 'Custom Quote',
    requestQuote: 'Request a Quote',
    printTypes: [
      ['Pub', 'Advertising Print', 'Flyers, dépliants, brochures, banners & vinyl stickers', 'Ideal for product launches, promotional campaigns, and ongoing brand visibility.'],
      ['Carterie', 'Business Cards & Stationery', 'Luxury business cards (soft-touch, spot UV, gold foil) & invitations', 'Compact, premium collateral for brand presentation and corporate events.'],
      ['Office', 'Corporate Office Supplies', 'Presentation folders, branded envelopes, notepads & stamps', 'Clean, consistent office stationery aligned with your corporate identity.'],
      ['Packaging', 'Custom Packaging & Bags', 'Branded kraft bags, custom product boxes & retail packaging', 'Elevate your products and enhance your in-store customer experience.'],
      ['Resto / Hotels', 'Restaurants & Hospitality', 'Menus (tear-proof/laminated), table mats, table talkers & bill presenters', 'Practical and elegant materials tailored for restaurants, cafés, and hotels.']
    ],
    printNote: 'Finishes (matte, gloss, spot UV, gilding), quantities, and custom dimensions are quoted on request with delivery across Morocco.',
    socialEyebrow: 'Social media management', socialTitle: 'Consistent content for every level of ambition.', socialIntro: 'Monthly packages for brands that want a reliable, professional social presence.',
    social: [
      ['Base', '2,190 DH', 'Build a clear social presence on the core platforms.', ['Instagram and Facebook', '8 posts', '8 stories', '2 Reels', 'Professional designs', 'Captions and hashtags', 'Monthly calendar']],
      ['Plus', '3,490 DH', 'Add TikTok and stronger content coverage.', ['Instagram, Facebook and TikTok', '12 posts', '12 stories', '4 Reels', 'Content scheduling', 'Editorial calendar', 'Detailed report'], true],
      ['Business', '5,490 DH', 'Complete and structured management.', ['3 platforms', '16 posts and 20 stories', '6 Reels', 'Content strategy', 'Community moderation', '1 Meta Ads campaign', 'Monthly meeting and report']]
    ], socialNote: 'Meta Ads media budget is not included.',
    comboEyebrow: 'All-in-one growth pack', comboTitle: 'Website + SMM + SEO + Ads + Maintenance', comboPrice: '7,900 DH / month', comboIntro: 'A full monthly package for businesses that want one partner for launch, growth, and ongoing support.', comboFeatures: ['Website creation', 'Facebook and Instagram management', 'SEO optimization', 'Meta Ads setup and management', 'Maintenance contract', 'Content calendar and posting', 'Monthly reporting and insights', 'WhatsApp and contact setup', 'Google Business Profile optimization'], comboCta: 'Choose this pack',
    customEyebrow: 'Built around your business', customTitle: 'Custom Client Pack', customText: 'No fixed price. We define the services, deliverables, timeline and investment after reviewing your activity, priorities, available content and goals.', customSteps: ['Discovery and business brief', 'Recommended service combination', 'Custom deliverables and schedule', 'Personal proposal with clear pricing'], customCta: 'Request your custom proposal',
    termsEyebrow: 'Commercial conditions', termsTitle: 'Clear rules protect the budget and timeline.', termsA: 'Start and validation', termsB: 'Quoted separately', termsLeft: ['50% before work begins', '50% before website publication', 'Timeline starts after content is received', 'Revision rounds depend on the selected pack', 'Extra requests require a separate quote'], termsRight: ['Domain name and hosting', 'Meta Ads media budget', 'Photo or video production', 'Online payment integration', 'Specific custom functionality'], termsNote: 'Prices shown are final (TTC). VAT is not applicable. Every package can be adapted to the client’s activity and objectives.',
    faqEyebrow: 'Frequently Asked Questions',
    faqTitle: 'Everything you need to know before starting.',
    faqIntro: 'Clear answers to common questions about our web packages, timelines, delivery, and payment terms in Morocco.',
    faq: [
      [
        'How much does a website cost in Morocco?',
        'Our transparent website packages start from 1,990 DH (MAD) for a Mini one-page landing site, 3,490 DH for an Essential multi-page showcase website, 5,900 DH for a Pro bilingual website, and 6,900 DH for a ready-to-sell e-commerce store. All prices are final (TTC) with no hidden fees.'
      ],
      [
        'How long does it take to design and launch a website?',
        'Delivery times depend on the project scope: 5 to 7 business days for a Mini site, 7 to 12 days for an Essential showcase website, and 2 to 3 weeks for Pro and E-commerce projects. The timeline begins once all content, texts, and assets are received.'
      ],
      [
        'What payment methods do you accept in Morocco?',
        'We accept bank transfers across all major Moroccan banks (Attijariwafa Bank, CIH, BMCE Bank of Africa, Banque Populaire, etc.), company checks, and cash deposits. Payment is divided into two installments: 50% before project kickoff and 50% upon final validation before publication.'
      ],
      [
        'Do you work with clients across all Moroccan cities?',
        'Yes, absolutely. While we are based in Casablanca, we collaborate remotely with businesses across Morocco, including Rabat, Marrakech, Tangier, Agadir, Fes, Meknes, and Oujda, as well as international clients targeting the Moroccan market.'
      ],
      [
        'How do custom quotes for print and advertising materials work?',
        'Our print production is tailored to your exact specifications. Simply select your desired category (advertising flyers, luxury business cards, corporate folders, packaging, or restaurant menus) and submit your request. We provide a detailed quote within 24 hours with delivery available across Morocco.'
      ]
    ]
  },
  fr: {
    file: 'fr/services.html',
    serviceSchemaName: 'Services de Création de Sites Web et Marketing Digital au Maroc',
    catalogSchemaName: 'Packs Web et Marketing Digital au Maroc',
    webEyebrow: 'Packs sites web', webTitle: 'Choisissez votre niveau de présence web.', webIntro: 'Des packs clairs pour les entreprises au Maroc qui veulent un site professionnel et adapté au mobile.',
    popular: 'Le plus populaire', from: 'À partir de', monthly: '/ mois', select: 'Choisir ce pack',
    webService: 'website',
    shopService: 'website',
    socialService: 'social',
    comboService: 'allinone',
    customService: 'digital',
    web: [
      ['Mini', '1 990 DH', 'Pour démarrer rapidement avec une présence professionnelle.', ['Site One Page — 5 sections', 'Design adapté au mobile', 'WhatsApp et formulaire', 'Google Maps et liens sociaux', 'SEO de base', '1 série de modifications', 'Livraison : 5 à 7 jours']],
      ['Essentiel', '3 490 DH', 'Le choix idéal pour une petite entreprise en croissance au Maroc.', ['Site vitrine — jusqu’à 4 pages', 'Design professionnel personnalisé', 'Galerie et présentation des services', 'WhatsApp et formulaire', 'Google Maps et SEO de base', '2 séries de modifications', 'Livraison : 7 à 12 jours'], true],
      ['Pro', '5 900 DH', 'Une présence complète pour attirer et convertir davantage.', ['Site professionnel — 7 pages', 'Versions française et arabe', 'Formulaire de devis', 'Google Analytics', 'SEO local et performance', '3 séries de modifications', '30 jours d’assistance']]
    ],
    shopEyebrow: 'Pack e-commerce', shopTitle: 'Lancez une boutique claire et prête à vendre.', shopPrice: '6 900 DH', shopText: 'Pour les boutiques et commerçants au Maroc qui souhaitent recevoir des commandes en ligne.', shopFeatures: ['Design professionnel et responsive', 'Jusqu’à 20 produits', 'Catégories et fiches produits', 'Panier d’achat', 'Commande directe par WhatsApp', 'Gestion des prix et du stock', 'SEO de base', 'Formation à la gestion'], shopNote: 'Paiement en ligne, livraison avancée et fonctionnalités spécifiques : sur devis.',
    printEyebrow: 'Impression & Supports Print', printTitle: 'Une structure simple pour choisir vos supports plus vite.', printIntro: 'Tous nos travaux d’impression sont réalisés sur mesure. Les tarifs dépendent du projet, des formats, finitions, types de papiers et quantités.',
    quotePrice: 'Sur devis',
    requestQuote: 'Demander un devis',
    printTypes: [
      ['Pub', 'Publicité imprimée', 'Flyers, dépliants, brochures, bâches & adhésifs', 'Idéal pour les lancements, promotions et communications récurrentes.'],
      ['Carterie', 'Cartes de visite & Invitations', 'Cartes de visite de luxe (soft-touch, vernis sélectif, dorure) & invitations', 'Supports compacts pour la présentation de marque et les événements.'],
      ['Office', 'Bureautique & Entreprise', 'Chemises à rabat, enveloppes, tampons & bloc-notes', 'Des outils de bureau propres et cohérents avec votre identité.'],
      ['Packaging', 'Packaging & Sacs', 'Sacs kraft personnalisés, boîtes & packaging produit', 'Pour valoriser vos produits et votre expérience en point de vente.'],
      ['Resto / Hôtels', 'Restauration & Hôtels', 'Menus indéchirables, sets de table, chevalets & porte-addition', 'Supports pratiques et élégants pour les lieux d’accueil.']
    ],
    printNote: 'Papiers de création, finitions spéciales (vernis 3D, dorure à chaud) et grands tirages : devis personnalisé avec livraison partout au Maroc.',
    socialEyebrow: 'Gestion des réseaux sociaux', socialTitle: 'Des contenus réguliers adaptés à votre ambition.', socialIntro: 'Des packs mensuels pour construire une présence sociale fiable et professionnelle.',
    social: [
      ['Base', '2 190 DH', 'Construire une présence claire sur les canaux essentiels.', ['Instagram et Facebook', '8 publications', '8 stories', '2 Reels', 'Designs professionnels', 'Textes et hashtags', 'Calendrier mensuel']],
      ['Plus', '3 490 DH', 'Ajouter TikTok et une couverture plus solide.', ['Instagram, Facebook et TikTok', '12 publications', '12 stories', '4 Reels', 'Programmation des contenus', 'Calendrier éditorial', 'Rapport détaillé'], true],
      ['Business', '5 490 DH', 'Une gestion complète et structurée.', ['3 plateformes', '16 publications et 20 stories', '6 Reels', 'Stratégie de contenu', 'Modération', '1 campagne Meta Ads', 'Réunion et rapport mensuel']]
    ], socialNote: 'Le budget publicitaire Meta Ads n’est pas inclus.',
    comboEyebrow: 'Pack tout-en-un', comboTitle: 'Site web + SMM + SEO + Ads + Maintenance', comboPrice: '7 900 DH / mois', comboIntro: 'Un pack mensuel complet pour les entreprises qui veulent un seul partenaire pour le lancement, la croissance et le suivi.', comboFeatures: ['Création de site web', 'Gestion Facebook et Instagram', 'Optimisation SEO', 'Mise en place et gestion Meta Ads', 'Contrat de maintenance', 'Calendrier éditorial et publication', 'Reporting mensuel et analyse', 'WhatsApp et formulaire de contact', 'Optimisation Google Business Profile'], comboCta: 'Choisir ce pack',
    customEyebrow: 'Construit autour de votre activité', customTitle: 'Pack Client Sur Mesure', customText: 'Aucun prix fixe. Nous définissons les services, livrables, délais et investissement après analyse de votre activité, de vos priorités, de vos contenus et de vos objectifs.', customSteps: ['Découverte et brief activité', 'Combinaison de services recommandée', 'Livrables et calendrier personnalisés', 'Proposition claire avec tarification'], customCta: 'Demander une proposition sur mesure',
    termsEyebrow: 'Conditions commerciales', termsTitle: 'Des règles claires protègent le budget et les délais.', termsA: 'Démarrage et validation', termsB: 'Facturé séparément', termsLeft: ['50 % avant le démarrage', '50 % avant la publication du site', 'Le délai commence après réception des contenus', 'Les modifications dépendent du pack choisi', 'Les demandes supplémentaires font l’objet d’un devis'], termsRight: ['Nom de domaine et hébergement', 'Budget publicitaire Meta Ads', 'Shooting photo ou vidéo', 'Paiement en ligne', 'Fonctionnalités spécifiques'], termsNote: 'Prix affichés TTC. TVA non applicable. Chaque pack peut être adapté à l’activité et aux objectifs du client.',
    faqEyebrow: 'Questions fréquentes',
    faqTitle: 'Tout ce que vous devez savoir avant de démarrer.',
    faqIntro: 'Des réponses claires sur nos packs web, délais, livraisons et modalités de paiement au Maroc.',
    faq: [
      [
        "Combien coûte la création d'un site web au Maroc ?",
        "Nos tarifs sont 100 % transparents : à partir de 1 990 DH pour un site One Page (Pack Mini), 3 490 DH pour un site vitrine multipages (Pack Essentiel), 5 900 DH pour un site professionnel bilingue (Pack Pro), et 6 900 DH pour une boutique e-commerce clé en main. Tous nos prix sont finaux (TTC) sans frais cachés."
      ],
      [
        "Combien de temps prend la création d'un site web ?",
        "Les délais varient selon le projet : 5 à 7 jours ouvrés pour un site Mini, 7 à 12 jours pour un site vitrine Essentiel, et 2 à 3 semaines pour un site Pro ou e-commerce. Le compte à rebours démarre dès réception de vos éléments et contenus."
      ],
      [
        "Quels sont les modes de paiement acceptés au Maroc ?",
        "Nous acceptons les virements bancaires (CIH, Attijariwafa Bank, BMCE Bank of Africa, Banque Populaire...), les chèques d'entreprise et les dépôts bancaires. Le règlement s'effectue en deux tranches : 50 % au démarrage et 50 % à la livraison finale avant la mise en ligne."
      ],
      [
        "Travaillez-vous avec des clients dans tout le Maroc ?",
        "Oui, absolument. Bien que basés à Casablanca, nous accompagnons des clients dans toutes les villes du Maroc (Rabat, Marrakech, Tanger, Fès, Agadir, Meknès, Oujda...) ainsi que des entreprises internationales ciblant le marché marocain, grâce à des processus de travail à distance fluides."
      ],
      [
        "Comment fonctionnent les devis pour l'impression et les supports print ?",
        "Tous nos travaux d'impression sont personnalisés. Choisissez votre catégorie (flyers publicitaires, cartes de visite de luxe, chemises d'entreprise, packaging ou menus) et envoyez votre demande. Nous vous transmettons un devis détaillé sous 24h avec livraison assurée partout au Maroc."
      ]
    ]
  },
  ar: {
    file: 'ar/services.html',
    serviceSchemaName: 'خدمات تصميم المواقع والتسويق الرقمي في المغرب',
    catalogSchemaName: 'باقات المواقع والتسويق الرقمي في المغرب',
    webEyebrow: 'باقات المواقع', webTitle: 'اختر مستوى الحضور الرقمي المناسب.', webIntro: 'باقات واضحة للشركات في المغرب التي تحتاج إلى موقع احترافي ومتجاوب مع الهاتف.',
    popular: 'الأكثر طلباً', from: 'ابتداءً من', monthly: '/ شهرياً', select: 'اختر هذه الباقة',
    webService: 'website',
    shopService: 'website',
    socialService: 'social',
    comboService: 'allinone',
    customService: 'digital',
    web: [
      ['ميني', '1,990 درهم', 'لبداية سريعة بحضور احترافي على الإنترنت.', ['موقع صفحة واحدة — 5 أقسام', 'تصميم متجاوب مع الهاتف', 'واتساب ونموذج تواصل', 'خرائط Google وروابط التواصل', 'تهيئة SEO أساسية', 'جولة تعديلات واحدة', 'التسليم خلال 5–7 أيام']],
      ['الأساسية', '3,490 درهم', 'الخيار المثالي لشركة صغيرة في مرحلة النمو في المغرب.', ['موقع تعريفي — حتى 4 صفحات', 'تصميم احترافي مخصص', 'معرض وعرض للخدمات', 'واتساب ونموذج تواصل', 'خرائط Google وSEO أساسي', 'جولتا تعديلات', 'التسليم خلال 7–12 يوماً'], true],
      ['برو', '5,900 درهم', 'حضور متكامل لجذب وتحويل عدد أكبر من العملاء.', ['موقع احترافي — 7 صفحات', 'نسختان فرنسية وعربية', 'نموذج طلب عرض سعر', 'إعداد Google Analytics', 'SEO محلي وتحسين الأداء', '3 جولات تعديلات', '30 يوماً من الدعم']]
    ],
    shopEyebrow: 'باقة التجارة الإلكترونية', shopTitle: 'أطلق متجراً واضحاً وجاهزاً للبيع.', shopPrice: '6,900 درهم', shopText: 'للمتاجر والبائعين في المغرب الذين يريدون استقبال الطلبات عبر الإنترنت.', shopFeatures: ['تصميم احترافي ومتجاوب', 'حتى 20 منتجاً', 'تصنيفات وصفحات منتجات', 'سلة مشتريات', 'طلب مباشر عبر واتساب', 'إدارة الأسعار والمخزون', 'SEO أساسي', 'تدريب على إدارة المتجر'], shopNote: 'الدفع الإلكتروني والتوصيل المتقدم والوظائف الخاصة: حسب عرض مخصص.',
    printEyebrow: 'خدمات الطباعة والمطبوعات', printTitle: 'هيكلة مبسطة لاختيار مطبوعاتك ومستلزماتك بسرعة.', printIntro: 'جميع أعمال الطباعة تتم حسب الطلب والمقاسات. تعتمد الأسعار على نوع العمل، الكميات، نوع الورق، والتشطيبات المطلوبة.',
    quotePrice: 'حسب الطلب',
    requestQuote: 'اطلب عرض سعر',
    printTypes: [
      ['دعاية وإعلان', 'مطبوعات الدعاية والإشهار', 'فلايرات، مطويات، بروشورات، باش (Bâche)، ولاصق إعلاني (Adhésif)', 'مثالية للإطلاق، الحملات الترويجية، والتواصل التجاري المستمر.'],
      ['بطاقات', 'بطاقات العمل والدعوات', 'كروت عمل فاخرة (سلوفان ناعم، ورنيش موضعي، تذهيب) وبطاقات دعوة', 'مطبوعات مدمجة وفاخرة لتقديم العلامة التجارية والفعاليات.'],
      ['مكتبي', 'مستلزمات المكاتب والشركات', 'ملفات بشرائح (Chemises)، أظرف، دفاتر ملاحظات، وأختام', 'أدوات مكتبية أنيقة ومنسجمة مع هويتك المؤسسية.'],
      ['تغليف', 'التعبئة والتغليف وأكياس كرافت', 'أكياس كرافت مخصصة، علب منتجات، وتغليف تجاري', 'لتعزيز قيمة منتجاتك وتحسين تجربة الزبائن في نقطة البيع.'],
      ['مطاعم وفنادق', 'مستلزمات المطاعم والضيافة', 'قوائم طعام (Menus)، مفارش طاولات، حوامل طاولات، وحوامل الحساب', 'أدوات عملية وأنيقة مصممة خصيصاً لأماكن الاستقبال والضيافة.']
    ],
    printNote: 'أنواع الورق الفاخر، التشطيبات الخاصة (ورنيش ثلاثي الأبعاد، تذهيب)، والكميات الكبيرة: عرض مخصص مع التوصيل لجميع مدن المغرب.',
    socialEyebrow: 'إدارة شبكات التواصل', socialTitle: 'محتوى منتظم يناسب مستوى طموحك.', socialIntro: 'باقات شهرية للعلامات التي تريد حضوراً اجتماعياً موثوقاً واحترافياً.',
    social: [
      ['أساسي', '2,190 درهم', 'لبناء حضور واضح على القنوات الأساسية.', ['إنستغرام وفيسبوك', '8 منشورات', '8 قصص', '2 Reels', 'تصاميم احترافية', 'نصوص وهاشتاغات', 'تقويم شهري']],
      ['بلس', '3,490 درهم', 'لإضافة تيك توك وتغطية محتوى أقوى.', ['إنستغرام وفيسبوك وتيك توك', '12 منشوراً', '12 قصة', '4 Reels', 'جدولة المحتوى', 'تقويم تحريري', 'تقرير مفصل'], true],
      ['الأعمال', '5,490 درهم', 'لإدارة كاملة ومنظمة.', ['3 منصات', '16 منشوراً و20 قصة', '6 Reels', 'استراتيجية محتوى', 'إدارة التفاعل', 'حملة Meta Ads واحدة', 'اجتماع وتقرير شهري']]
    ], socialNote: 'ميزانية إعلانات Meta Ads غير مشمولة.',
    comboEyebrow: 'باقة شاملة', comboTitle: 'موقع + SMM + SEO + Ads + صيانة', comboPrice: '7,900 درهم / شهرياً', comboIntro: 'باقة شهرية متكاملة للشركات التي تريد شريكاً واحداً للإطلاق والنمو والمتابعة المستمرة.', comboFeatures: ['إنشاء موقع ويب', 'إدارة فيسبوك وإنستغرام', 'تحسين SEO', 'إعداد وإدارة Meta Ads', 'عقد صيانة', 'تقويم نشر ومحتوى', 'تقرير شهري وتحليل', 'واتساب ونموذج تواصل', 'تحسين Google Business Profile'], comboCta: 'اختر هذه الباقة',
    customEyebrow: 'مصممة حول نشاطك', customTitle: 'باقة عميل مخصصة', customText: 'بدون سعر ثابت. نحدد الخدمات والمخرجات والمدة والاستثمار بعد دراسة نشاط العميل وأولوياته والمحتوى المتوفر والأهداف.', customSteps: ['جلسة اكتشاف وملخص النشاط', 'توصية بمزيج الخدمات المناسب', 'مخرجات وجدول زمني مخصصان', 'عرض شخصي بسعر واضح'], customCta: 'اطلب عرضك المخصص',
    termsEyebrow: 'الشروط التجارية', termsTitle: 'قواعد واضحة تحمي الميزانية والمدة.', termsA: 'البدء والموافقة', termsB: 'يتم احتسابه بشكل منفصل', termsLeft: ['50٪ قبل بدء العمل', '50٪ قبل نشر الموقع', 'تبدأ المدة بعد استلام المحتوى', 'عدد التعديلات حسب الباقة', 'الطلبات الإضافية تحتاج عرضاً منفصلاً'], termsRight: ['اسم النطاق والاستضافة', 'ميزانية إعلانات Meta Ads', 'تصوير الصور أو الفيديو', 'الدفع الإلكتروني', 'الوظائف الخاصة'], termsNote: 'الأسعار المعروضة نهائية وشاملة (TTC)، وضريبة القيمة المضافة غير مطبقة. يمكن تكييف كل باقة مع نشاط العميل وأهدافه.',
    faqEyebrow: 'الأسئلة الشائعة',
    faqTitle: 'كل ما تحتاج لمعرفته قبل بدء مشروعك.',
    faqIntro: 'إجابات واضحة حول باقات المواقع، المواعيد، التوصيل وطرق الدفع في المغرب.',
    faq: [
      [
        'كم تبلغ تكلفة إنشاء موقع إلكتروني في المغرب؟',
        'أسعارنا شفافة وتبدأ من 1,990 درهم لموقع صفحة واحدة (باقة ميني)، و3,490 درهم لموقع تعريفي متكامل (الباقة الأساسية)، و5,900 درهم لموقع احترافي ثنائي اللغة (باقة برو)، و6,900 درهم لمتجر إلكتروني جاهز للبيع. جميع الأسعار نهائية وشاملة بدون أي تكاليف خفية.'
      ],
      [
        'كم تستغرق مدة تصميم وإطلاق الموقع؟',
        'تعتمد المدة على نوع المشروع: من 5 إلى 7 أيام عمل لباقة ميني، ومن 7 إلى 12 يوماً للموقع التعريفي الأساسي، ومن أسبوعين إلى 3 أسابيع للمواقع المتقدمة والمتاجر الإلكترونية. يبدأ العد التنازلي بعد استلام وتأكيد المحتوى المطلوب.'
      ],
      [
        'ما هي طرق الدفع المقبولة في المغرب؟',
        'نقبل التحويلات البنكية عبر جميع البنوك المغربية (CIH، التجاري وفا بنك، البنك الشعبي، بنك إفريقيا...)، بالإضافة إلى الشيكات والإيداع البنكي. يتم تقسيم الدفع على دفعتين: 50% عند بدء العمل و50% بعد المعاينة والموافقة النهائية قبل النشر.'
      ],
      [
        'هل تقدمون خدماتكم للشركات في كافة مدن المغرب؟',
        'نعم بالتأكيد. رغم تواجدنا في الدار البيضاء، إلا أننا نعمل عن بعد بكل سلاسة واحترافية مع عملاء في جميع مدن المملكة (الرباط، مراكش، طنجة، فاس، أكادير، مكناس، وجدة...) وكذلك مع شركات دولية تستهدف السوق المغربي.'
      ],
      [
        'كيف تتم طلبات عروض الأسعار لمستلزمات الطباعة والدعاية؟',
        'جميع خدمات الطباعة لدينا مخصصة بالكامل حسب المقاسات والمواصفات. ما عليك سوى اختيار الفئة المطلوبة (فلايرات، كروت عمل فاخرة، ملفات شركات، تغليف، أو قوائم طعام) وإرسال التفاصيل. نرسل لك عرض سعر مفصل خلال 24 ساعة مع خدمة التوصيل لكافة مدن المغرب.'
      ]
    ]
  }
};

const list = (items) => `<ul class="pack-list">\n${items.map((item) => `            <li>${item}</li>`).join('\n')}\n          </ul>`;
const packLink = (name) => `contact.html?pack=${encodeURIComponent(name)}&service=${encodeURIComponent(name)}`;
const printLink = (type) => `contact.html?service=print&type=${encodeURIComponent(type)}`;

const cards = (packs, t, monthly = false) => `
      <div class="pricing-grid">
${packs.map(([name, price, intro, features, featured]) => `        <article class="price-card${featured ? ' is-featured' : ''}" data-aos="fade-up">
          ${featured ? `<span class="popular-label">${t.popular}</span>` : ''}
          <div class="pack-head">
            <span class="pack-name">${name}</span>
            <strong class="pack-price">${price}</strong>${monthly ? `<span class="price-period">${t.monthly}</span>` : ''}
          </div>
          <p class="pack-intro">${intro}</p>
          ${list(features)}
          <a href="${packLink(name)}" class="btn ${featured ? 'btn-primary' : 'btn-outline'}">${t.select}</a>
        </article>`).join('\n')}
      </div>`;

const printCards = (types, t) => `
      <div class="print-catalog-grid">
${types.map(([tag, title, supports, desc]) => `        <article class="print-type-card" data-aos="fade-up">
          <div>
            <span class="print-tag">${tag}</span>
            <h3>${title}</h3>
            <p class="print-supports">${supports}</p>
            <p class="print-desc">${desc}</p>
          </div>
          <div class="print-foot">
            <span class="print-price-badge">${t.quotePrice}</span>
            <a href="${printLink(title)}" class="btn btn-primary">${t.requestQuote}</a>
          </div>
        </article>`).join('\n')}
      </div>`;

const heading = (eyebrow, title, intro = '') => `<div class="pricing-heading">
        <span class="eyebrow">${eyebrow}</span>
        <h2>${title}</h2>
        ${intro ? `<p>${intro}</p>` : ''}
      </div>`;

const faqAccordion = (faqList) => `
      <div class="faq-accordion">
${faqList.map(([q, a], i) => `        <details class="faq-item"${i === 0 ? ' open' : ''}>
          <summary class="faq-question"><span>${q}</span><span class="faq-icon" aria-hidden="true">+</span></summary>
          <div class="faq-answer"><p>${a}</p></div>
        </details>`).join('\n')}
      </div>`;

const footers = {
  en: `  <footer class="footer">
    <div class="container footer-grid">
      <div><h2>AGENCE WEB4U</h2><p class="meta">Premium digital agency in Morocco specialized in websites, SEO, social media, Meta Ads, branding, and digital marketing.</p></div>
      <div><h3>Quick Links</h3><ul><li><a href="index.html">Home</a></li><li><a href="about.html">About</a></li><li><a href="services.html">Services</a></li><li><a href="portfolio.html">Portfolio</a></li><li><a href="blog.html">Blog</a></li><li><a href="contact.html">Contact</a></li></ul></div>
      <div><h3>Contact</h3><ul><li><a href="tel:+212694360941">+212 694-360941</a></li><li><a href="mailto:contact@agenceweb4u.com">contact@agenceweb4u.com</a></li><li><a href="https://agenceweb4u.com">agenceweb4u.com</a></li><li>Morocco</li></ul></div>
    </div>
    <p class="footer-legal"><a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a></p>
  </footer>

  <a href="https://wa.me/212694360941" class="whatsapp-float" target="_blank" rel="noopener" aria-label="Contact on WhatsApp">
    <svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.01 0C5.38 0 0 5.37 0 12a11.9 11.9 0 0 0 1.63 6.02L0 24l6.15-1.61a12.02 12.02 0 0 0 5.86 1.5h.01C18.62 23.89 24 18.52 24 11.9c0-3.18-1.24-6.17-3.48-8.42ZM12.02 21.9h-.01a9.97 9.97 0 0 1-5.09-1.4l-.36-.21-3.65.96.97-3.56-.23-.37A9.9 9.9 0 0 1 2.1 12C2.1 6.54 6.55 2.1 12.02 2.1a9.87 9.87 0 0 1 7.02 2.91A9.85 9.85 0 0 1 21.9 12c0 5.46-4.44 9.9-9.88 9.9Zm5.43-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.46.13-.6.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.48s1.08 2.88 1.23 3.08c.15.2 2.13 3.26 5.16 4.57.72.31 1.29.5 1.73.63.73.23 1.4.2 1.93.12.59-.09 1.76-.72 2-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>
  </a>

  <div class="sticky-cta" aria-label="Quick lead actions">
    <a href="contact.html" class="btn btn-primary">Get a Free Quote</a>
    <a href="https://wa.me/212694360941" target="_blank" rel="noopener" class="btn btn-outline">Contact on WhatsApp</a>
  </div>

  <script src="assets/js/main.js" defer></script>`,
  fr: `  <footer class="footer">
    <div class="container footer-grid">
      <div><h2>AGENCE WEB4U</h2><p class="meta">Agence digitale premium au Maroc spécialisée en création de sites web, SEO, réseaux sociaux, Meta Ads, branding et marketing digital.</p></div>
      <div><h3>Liens rapides</h3><ul><li><a href="index.html">Accueil</a></li><li><a href="about.html">À propos</a></li><li><a href="services.html">Services</a></li><li><a href="portfolio.html">Portfolio</a></li><li><a href="blog.html">Blog</a></li><li><a href="contact.html">Contact</a></li></ul></div>
      <div><h3>Contact</h3><ul><li><a href="tel:+212694360941">+212 694-360941</a></li><li><a href="mailto:contact@agenceweb4u.com">contact@agenceweb4u.com</a></li><li><a href="https://agenceweb4u.com">agenceweb4u.com</a></li><li>Maroc</li></ul></div>
    </div>
    <p class="footer-legal"><a href="privacy.html">Confidentialité</a> · <a href="terms.html">Conditions</a></p>
  </footer>

  <a href="https://wa.me/212694360941" class="whatsapp-float" target="_blank" rel="noopener" aria-label="Contact WhatsApp">
    <svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.01 0C5.38 0 0 5.37 0 12a11.9 11.9 0 0 0 1.63 6.02L0 24l6.15-1.61a12.02 12.02 0 0 0 5.86 1.5h.01C18.62 23.89 24 18.52 24 11.9c0-3.18-1.24-6.17-3.48-8.42ZM12.02 21.9h-.01a9.97 9.97 0 0 1-5.09-1.4l-.36-.21-3.65.96.97-3.56-.23-.37A9.9 9.9 0 0 1 2.1 12C2.1 6.54 6.55 2.1 12.02 2.1a9.87 9.87 0 0 1 7.02 2.91A9.85 9.85 0 0 1 21.9 12c0 5.46-4.44 9.9-9.88 9.9Zm5.43-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.46.13-.6.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.48s1.08 2.88 1.23 3.08c.15.2 2.13 3.26 5.16 4.57.72.31 1.29.5 1.73.63.73.23 1.4.2 1.93.12.59-.09 1.76-.72 2-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>
  </a>

  <div class="sticky-cta" aria-label="Actions rapides">
    <a href="contact.html" class="btn btn-primary">Devis gratuit</a>
    <a href="https://wa.me/212694360941" target="_blank" rel="noopener" class="btn btn-outline">WhatsApp</a>
  </div>

  <script src="../assets/js/main.js" defer></script>`,
  ar: `  <footer class="footer">
    <div class="container footer-grid">
      <div><h2>AGENCE WEB4U</h2><p class="meta">وكالة رقمية متميزة في المغرب متخصصة في تصميم المواقع، SEO، إدارة السوشيال ميديا، إعلانات ميتا، الهوية البصرية، والتسويق الرقمي.</p></div>
      <div><h3>روابط سريعة</h3><ul><li><a href="index.html">الرئيسية</a></li><li><a href="about.html">من نحن</a></li><li><a href="services.html">الخدمات</a></li><li><a href="portfolio.html">الأعمال</a></li><li><a href="blog.html">المدونة</a></li><li><a href="contact.html">اتصل بنا</a></li></ul></div>
      <div><h3>التواصل</h3><ul><li><a href="tel:+212694360941">+212 694-360941</a></li><li><a href="mailto:contact@agenceweb4u.com">contact@agenceweb4u.com</a></li><li><a href="https://agenceweb4u.com">agenceweb4u.com</a></li><li>المغرب</li></ul></div>
    </div>
    <p class="footer-legal"><a href="privacy.html">الخصوصية</a> · <a href="terms.html">الشروط</a></p>
  </footer>

  <a href="https://wa.me/212694360941" class="whatsapp-float" target="_blank" rel="noopener" aria-label="تواصل عبر واتساب">
    <svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.86 11.86 0 0 0 12.01 0C5.38 0 0 5.37 0 12a11.9 11.9 0 0 0 1.63 6.02L0 24l6.15-1.61a12.02 12.02 0 0 0 5.86 1.5h.01C18.62 23.89 24 18.52 24 11.9c0-3.18-1.24-6.17-3.48-8.42ZM12.02 21.9h-.01a9.97 9.97 0 0 1-5.09-1.4l-.36-.21-3.65.96.97-3.56-.23-.37A9.9 9.9 0 0 1 2.1 12C2.1 6.54 6.55 2.1 12.02 2.1a9.87 9.87 0 0 1 7.02 2.91A9.85 9.85 0 0 1 21.9 12c0 5.46-4.44 9.9-9.88 9.9Zm5.43-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.46.13-.6.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.48s1.08 2.88 1.23 3.08c.15.2 2.13 3.26 5.16 4.57.72.31 1.29.5 1.73.63.73.23 1.4.2 1.93.12.59-.09 1.76-.72 2-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z"/></svg>
  </a>

  <div class="sticky-cta" aria-label="أزرار سريعة">
    <a href="contact.html" class="btn btn-primary">احصل على عرض سعر</a>
    <a href="https://wa.me/212694360941" target="_blank" rel="noopener" class="btn btn-outline">واتساب</a>
  </div>

  <script src="../assets/js/main.js" defer></script>`
};

const makeSchema = (locale, t) => {
  const isEn = locale === 'en';
  const isFr = locale === 'fr';
  const pageUrl = isEn ? 'https://agenceweb4u.com/services.html' : isFr ? 'https://agenceweb4u.com/fr/services.html' : 'https://agenceweb4u.com/ar/services.html';

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        'name': t.serviceSchemaName,
        'provider': {
          '@type': 'Organization',
          'name': 'Agence Web4U',
          'url': 'https://agenceweb4u.com',
          'telephone': '+212694360941',
          'email': 'contact@agenceweb4u.com'
        },
        'areaServed': {
          '@type': 'Country',
          'name': 'Morocco'
        },
        'serviceType': isEn
          ? 'Website Creation, SEO, Social Media Management, Meta Ads, Print & Production, Branding'
          : isFr
          ? 'Création de site web, SEO, Gestion des réseaux sociaux, Meta Ads, Impression & Print, Branding'
          : 'تصميم المواقع، تحسين محركات البحث، إدارة السوشيال ميديا، إعلانات ميتا، الطباعة والمطبوعات، الهوية البصرية',
        'hasOfferCatalog': {
          '@type': 'OfferCatalog',
          'name': t.catalogSchemaName,
          'itemListElement': [
            {
              '@type': 'Offer',
              'name': `${t.web[0][0]} Website Pack`,
              'description': t.web[0][2],
              'price': '1990',
              'priceCurrency': 'MAD',
              'availability': 'https://schema.org/InStock',
              'url': `${pageUrl}#website-packs`
            },
            {
              '@type': 'Offer',
              'name': `${t.web[1][0]} Website Pack`,
              'description': t.web[1][2],
              'price': '3490',
              'priceCurrency': 'MAD',
              'availability': 'https://schema.org/InStock',
              'url': `${pageUrl}#website-packs`
            },
            {
              '@type': 'Offer',
              'name': `${t.web[2][0]} Website Pack`,
              'description': t.web[2][2],
              'price': '5900',
              'priceCurrency': 'MAD',
              'availability': 'https://schema.org/InStock',
              'url': `${pageUrl}#website-packs`
            },
            {
              '@type': 'Offer',
              'name': t.shopEyebrow,
              'description': t.shopText,
              'price': '6900',
              'priceCurrency': 'MAD',
              'availability': 'https://schema.org/InStock',
              'url': pageUrl
            },
            {
              '@type': 'Offer',
              'name': t.comboTitle,
              'description': t.comboIntro,
              'price': '7900',
              'priceCurrency': 'MAD',
              'priceSpecification': {
                '@type': 'UnitPriceSpecification',
                'price': '7900',
                'priceCurrency': 'MAD',
                'unitCode': 'MON'
              },
              'availability': 'https://schema.org/InStock',
              'url': pageUrl
            }
          ]
        }
      },
      {
        '@type': 'FAQPage',
        'mainEntity': t.faq.map(([q, a]) => ({
          '@type': 'Question',
          'name': q,
          'acceptedAnswer': {
            '@type': 'Answer',
            'text': a
          }
        }))
      }
    ]
  };

  return `  <script type="application/ld+json">\n  ${JSON.stringify(schema, null, 2).replace(/\n/g, '\n  ')}\n  </script>`;
};

for (const [locale, t] of Object.entries(locales)) {
  let html = await readFile(t.file, 'utf8');

  // Replace or inject Schema JSON-LD in head
  const schemaBlock = makeSchema(locale, t);
  if (/<script type="application\/ld\+json">[\s\S]*?<\/script>/.test(html)) {
    html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, schemaBlock.trim());
  } else {
    html = html.replace(/<\/head>/, `${schemaBlock}\n</head>`);
  }

  const content = `
    <section class="section pricing-section" id="website-packs">
      <div class="container">
        ${heading(t.webEyebrow, t.webTitle, t.webIntro)}
        ${cards(t.web, t)}
      </div>
    </section>

    <section class="section commerce-section">
      <div class="container">
        <article class="commerce-pack" data-aos="fade-up">
          <div class="commerce-copy">
            ${heading(t.shopEyebrow, t.shopTitle, t.shopText)}
            <div class="commerce-price">
              <span>${t.from}</span>
              <strong>${t.shopPrice}</strong>
            </div>
            <a href="${packLink(t.shopEyebrow)}" class="btn btn-primary">${t.select}</a>
          </div>
          <div class="commerce-details">
            ${list(t.shopFeatures)}
            <p class="pack-note">${t.shopNote}</p>
          </div>
        </article>
      </div>
    </section>

    <section class="section pricing-section" id="print-packs">
      <div class="container">
        ${heading(t.printEyebrow, t.printTitle, t.printIntro)}
        ${printCards(t.printTypes, t)}
        <p class="section-note">${t.printNote}</p>
      </div>
    </section>

    <section class="section pricing-section" id="social-packs">
      <div class="container">
        ${heading(t.socialEyebrow, t.socialTitle, t.socialIntro)}
        ${cards(t.social, t, true)}
        <p class="section-note">${t.socialNote}</p>
      </div>
    </section>

    <section class="section commerce-section">
      <div class="container">
        <article class="commerce-pack" data-aos="fade-up">
          <div class="commerce-copy">
            ${heading(t.comboEyebrow, t.comboTitle, t.comboIntro)}
            <div class="commerce-price">
              <span>${t.from}</span>
              <strong>${t.comboPrice}</strong>
            </div>
            <a href="${packLink(t.comboTitle)}" class="btn btn-primary">${t.comboCta}</a>
          </div>
          <div class="commerce-details">
            ${list(t.comboFeatures)}
          </div>
        </article>
      </div>
    </section>

    <section class="section custom-pack-section">
      <div class="container">
        <article class="custom-pack" data-aos="fade-up">
          <div>
            <span class="eyebrow">${t.customEyebrow}</span>
            <h2>${t.customTitle}</h2>
            <p>${t.customText}</p>
            <a href="${packLink(t.customTitle)}" class="btn btn-primary">${t.customCta}</a>
          </div>
          ${list(t.customSteps)}
        </article>
      </div>
    </section>

    <section class="section terms-section">
      <div class="container">
        ${heading(t.termsEyebrow, t.termsTitle)}
        <div class="terms-grid">
          <article>
            <h3>${t.termsA}</h3>
            ${list(t.termsLeft)}
          </article>
          <article>
            <h3>${t.termsB}</h3>
            ${list(t.termsRight)}
          </article>
        </div>
        <p class="section-note">${t.termsNote}</p>
      </div>
    </section>

    <section class="section faq-section" id="faq">
      <div class="container">
        ${heading(t.faqEyebrow, t.faqTitle, t.faqIntro)}
        ${faqAccordion(t.faq)}
      </div>
    </section>`;

  let updated = html.replace(/(<section class="page-hero">[\s\S]*?<\/section>)[\s\S]*?(<\/main>)/, `$1${content}\n  $2`);

  // Ensure footer, whatsapp float, sticky-cta, and script are present
  const footerBlock = footers[locale];
  updated = updated.replace(/<\/main>[\s\S]*?<\/body>/, `</main>\n\n${footerBlock}\n</body>`);

  await writeFile(t.file, updated);
}

console.log('Services pages updated with Schemas, Offers, FAQs, and formatted sections.');
