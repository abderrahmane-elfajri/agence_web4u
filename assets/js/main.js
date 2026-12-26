(function () {
  const themeKey = 'agence-web4u-theme';
  const root = document.documentElement;
  const language = (root.lang || 'en').toLowerCase().split('-')[0];
  const themeLabels = {
    en: { light: 'Switch to white mode', dark: 'Switch to dark mode' },
    fr: { light: 'Passer en mode clair', dark: 'Passer en mode sombre' },
    ar: { light: 'التبديل إلى الوضع الفاتح', dark: 'التبديل إلى الوضع الداكن' }
  };

  const readTheme = () => {
    try {
      const storedTheme = localStorage.getItem(themeKey);
      if (storedTheme === 'light' || storedTheme === 'dark') return storedTheme;
    } catch {
      return 'dark';
    }
    return 'dark';
  };

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      /* ignore storage errors */
    }
  };

  const getThemeLabels = () => themeLabels[language] || themeLabels.en;

  applyTheme(readTheme());

  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navExtra = document.querySelector('.nav-extra');
  const navCta = navExtra?.querySelector('.nav-cta');

  if (navExtra) {
    const themeButton = document.createElement('button');
    themeButton.type = 'button';
    themeButton.className = 'theme-toggle';

    const updateThemeButton = () => {
      const labels = getThemeLabels();
      const isLight = root.dataset.theme === 'light';
      themeButton.innerHTML = isLight
        ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21 12.8A8.5 8.5 0 0 1 11.2 3a9 9 0 1 0 9.8 9.8Z"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 1.9a1 1 0 0 1 1 1V5a1 1 0 1 1-2 0V2.9a1 1 0 0 1 1-1Zm0 15.1a4 4 0 1 1 0-8 4 4 0 0 1 0 8ZM4.2 4.2a1 1 0 0 1 1.4 0l1.5 1.5A1 1 0 1 1 5.7 7.1L4.2 5.6a1 1 0 0 1 0-1.4Zm14.7 14.7a1 1 0 0 1 1.4 0l1.5 1.5a1 1 0 1 1-1.4 1.4l-1.5-1.5a1 1 0 0 1 0-1.4ZM1.9 12a1 1 0 0 1 1-1H5a1 1 0 1 1 0 2H2.9a1 1 0 0 1-1-1Zm15.1 0a1 1 0 0 1 1-1H20a1 1 0 1 1 0 2h-2a1 1 0 0 1-1-1Zm-11.8 8.5a1 1 0 0 1 0-1.4l1.5-1.5a1 1 0 1 1 1.4 1.4L7.1 20a1 1 0 0 1-1.4 0Zm14.7-14.7a1 1 0 0 1 0-1.4l1.5-1.5a1 1 0 1 1 1.4 1.4l-1.5 1.5a1 1 0 0 1-1.4 0Z"/></svg>';
      themeButton.setAttribute('aria-label', isLight ? labels.dark : labels.light);
      themeButton.setAttribute('title', isLight ? labels.dark : labels.light);
      themeButton.setAttribute('aria-pressed', String(isLight));
    };

    themeButton.addEventListener('click', () => {
      const nextTheme = root.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(nextTheme);
      updateThemeButton();
    });

    updateThemeButton();
    if (navCta) navExtra.insertBefore(themeButton, navCta);
    else navExtra.append(themeButton);
  }

  const stickyCta = document.querySelector('.sticky-cta');
  if (header || stickyCta) {
    const threshold = document.body.classList.contains('home-page') ? 320 : 120;
    const onScroll = () => {
      const y = window.scrollY;
      header?.classList.toggle('scrolled', y > 24);
      stickyCta?.classList.toggle('is-visible', y > threshold);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (menuToggle && navLinks) {
    if (!navLinks.id) navLinks.id = 'primary-navigation';
    menuToggle.setAttribute('aria-controls', navLinks.id);
    const mobileMenu = window.matchMedia('(max-width: 900px)');
    const language = document.documentElement.lang;
    const labels = {
      en: { open: 'Open navigation', close: 'Close navigation' },
      fr: { open: 'Ouvrir la navigation', close: 'Fermer la navigation' },
      ar: { open: 'فتح القائمة', close: 'إغلاق القائمة' }
    };
    const menuLabels = labels[language] || labels.en;
    const focusableSelector = 'a[href], button:not([disabled])';

    let backdrop = document.querySelector('.menu-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'menu-backdrop';
      document.body.append(backdrop);
    }

    const drawerActionLabels = {
      en: { quote: 'Get a Free Quote', whatsapp: 'Contact on WhatsApp' },
      fr: { quote: 'Obtenir un devis gratuit', whatsapp: 'Contacter sur WhatsApp' },
      ar: { quote: 'احصل على عرض سعر', whatsapp: 'تواصل عبر واتساب' }
    };
    const drawerLabels = drawerActionLabels[language] || drawerActionLabels.en;

    const contactPath = window.location.pathname.includes('/insights/') ? '../contact.html' : 'contact.html';
    const headerLangSwitcher = document.querySelector('.lang-switcher');

    let drawerActions = navLinks.querySelector('.nav-drawer-actions');
    if (!drawerActions) {
      drawerActions = document.createElement('div');
      drawerActions.className = 'nav-drawer-actions';
      drawerActions.innerHTML = `
        <a href="${contactPath}" class="btn btn-primary">${drawerLabels.quote}</a>
        <a href="https://wa.me/212694360941" target="_blank" rel="noopener" class="btn btn-outline">${drawerLabels.whatsapp}</a>
      `;
      if (headerLangSwitcher) {
        const drawerLang = document.createElement('div');
        drawerLang.className = 'drawer-lang-switcher';
        drawerLang.setAttribute('aria-label', headerLangSwitcher.getAttribute('aria-label') || 'Language switcher');
        headerLangSwitcher.querySelectorAll('a').forEach((langLink) => {
          const clone = langLink.cloneNode(true);
          drawerLang.append(clone);
        });
        drawerActions.append(drawerLang);
      }
      navLinks.append(drawerActions);
    }

    const setMenuState = (open, restoreFocus = false) => {
      const shouldOpen = Boolean(open && mobileMenu.matches);
      navLinks.classList.toggle('open', shouldOpen);
      menuToggle.classList.toggle('is-open', shouldOpen);
      menuToggle.setAttribute('aria-expanded', String(shouldOpen));
      menuToggle.setAttribute('aria-label', shouldOpen ? menuLabels.close : menuLabels.open);
      header?.classList.toggle('menu-is-open', shouldOpen);
      document.body.classList.toggle('menu-open', shouldOpen);
      backdrop.classList.toggle('is-active', shouldOpen);
      navLinks.inert = mobileMenu.matches && !shouldOpen;
      if (shouldOpen) navLinks.querySelector('a')?.focus();
      if (restoreFocus) menuToggle.focus();
    };

    menuToggle.addEventListener('click', () => setMenuState(!navLinks.classList.contains('open')));
    backdrop.addEventListener('click', () => setMenuState(false));

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setMenuState(false);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navLinks.classList.contains('open')) setMenuState(false, true);
      if (event.key === 'Tab' && navLinks.classList.contains('open')) {
        const focusable = [...navLinks.querySelectorAll(focusableSelector)];
        const first = focusable[0];
        const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          menuToggle.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          menuToggle.focus();
        } else if (event.shiftKey && document.activeElement === menuToggle) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === menuToggle) {
          event.preventDefault();
          first?.focus();
        }
      }
    });

    document.addEventListener('click', (event) => {
      if (navLinks.classList.contains('open') && !navLinks.contains(event.target) && !menuToggle.contains(event.target) && !backdrop.contains(event.target)) {
        setMenuState(false);
      }
    });

    mobileMenu.addEventListener('change', () => setMenuState(false));
    setMenuState(false);
  }

  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach((link) => {
    const linkPath = new URL(link.href, window.location.href).pathname.split('/').pop() || 'index.html';
    if (linkPath === path) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });

  document.querySelectorAll('form[data-async-form]').forEach((form) => {
    const submitButton = form.querySelector('button[type="submit"]');
    const originalLabel = submitButton?.textContent;
    const language = document.documentElement.lang;
    const submittingLabels = {
      en: 'Sending…',
      fr: 'Envoi…',
      ar: 'جارٍ الإرسال…'
    };
    const selectedPack = new URLSearchParams(window.location.search).get('pack');
    const serviceSelect = form.querySelector('select[name="service"]');

    const serviceMap = {
      en: {
        website: 'Website Creation',
        allinone: 'All-in-one growth pack',
        seo: 'SEO Optimization',
        social: 'Social Media Management',
        ads: 'Meta Ads',
        branding: 'Branding & Design',
        print: 'Print & Production',
        digital: 'Digital Marketing'
      },
      fr: {
        website: 'Création de site web',
        allinone: 'Pack tout-en-un',
        seo: 'SEO',
        social: 'Gestion des réseaux sociaux',
        ads: 'Meta Ads',
        branding: 'Branding & design',
        print: 'Impression & Supports Print',
        digital: 'Marketing digital'
      },
      ar: {
        website: 'تصميم المواقع',
        allinone: 'باقة شاملة',
        seo: 'تحسين محركات البحث',
        social: 'إدارة السوشيال ميديا',
        ads: 'إعلانات ميتا',
        branding: 'الهوية البصرية',
        print: 'خدمات الطباعة والمطبوعات',
        digital: 'التسويق الرقمي'
      }
    };

    const resolveService = (pack = '') => {
      const value = pack.toLowerCase();
      const map = serviceMap[language] || serviceMap.en;
      if (/all[- ]?in[- ]?one|tout[- ]en[- ]un|شاملة|متكاملة|growth pack|\+\s*smm\s*\+\s*seo/i.test(value)) return map.allinone;
      if (/website|site web|site|موقع|creation de site|création/i.test(value)) return map.website;
      if (/seo|référencement|تحسين|search/i.test(value)) return map.seo;
      if (/social|smm|réseaux|media|السوشيال|شبكات/i.test(value)) return map.social;
      if (/ads|meta|إعلانات/i.test(value)) return map.ads;
      if (/print|impression|طباعة|مطبوع|packaging/i.test(value)) return map.print;
      if (/brand|branding|هوية/i.test(value)) return map.branding;
      return map.digital;
    };

    const resolveServiceByKey = (serviceKey = '') => {
      const key = serviceKey.toLowerCase();
      const map = serviceMap[language] || serviceMap.en;
      if (map[key]) return map[key];
      return '';
    };

    const selectedService = new URLSearchParams(window.location.search).get('service');
    const selectedType = new URLSearchParams(window.location.search).get('type');

    if (selectedPack || selectedService || selectedType) {
      const packInput = document.createElement('input');
      packInput.type = 'hidden';
      packInput.name = 'requested_package';
      packInput.value = selectedPack || selectedType || selectedService;
      form.prepend(packInput);

      if (serviceSelect && !serviceSelect.value) {
        const svcNorm = (selectedService || '').trim().toLowerCase();
        const typeNorm = (selectedType || '').trim().toLowerCase();
        const exactOption = [...serviceSelect.options].find((option) => {
          const val = option.value.trim().toLowerCase();
          const txt = option.textContent.trim().toLowerCase();
          return (svcNorm && (val === svcNorm || txt === svcNorm)) ||
            (typeNorm && (val === typeNorm || txt.includes(typeNorm)));
        });
        const suggestedService = exactOption?.value || resolveServiceByKey(selectedService) || resolveService(selectedPack || selectedType || selectedService);
        if (suggestedService) {
          const matchedOption = [...serviceSelect.options].find((o) => o.value.toLowerCase() === suggestedService.toLowerCase());
          if (matchedOption) serviceSelect.value = matchedOption.value;
        }
      }

      const noteText = selectedPack || selectedType;
      if (noteText) {
        const packLabels = {
          en: `Selected: ${noteText}`,
          fr: `Sélection : ${noteText}`,
          ar: `المحدد: ${noteText}`
        };
        const packNotice = document.createElement('p');
        packNotice.className = 'selected-pack-note';
        packNotice.textContent = packLabels[language] || packLabels.en;
        form.prepend(packNotice);
      }
    }

    const setFieldError = (input, message) => {
      const field = input.closest('.field');
      if (!field) return;
      field.classList.add('is-invalid');
      let err = field.querySelector('.field-error');
      if (!err) {
        err = document.createElement('span');
        err.className = 'field-error';
        field.append(err);
      }
      err.textContent = message;
    };

    const clearFieldError = (input) => {
      const field = input.closest('.field');
      if (!field) return;
      field.classList.remove('is-invalid');
      field.querySelector('.field-error')?.remove();
    };

    form.querySelectorAll('input, select, textarea').forEach((input) => {
      input.addEventListener('input', () => clearFieldError(input));
      input.addEventListener('change', () => clearFieldError(input));
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const localMessages = {
        en: 'The form cannot be tested from a local HTML file. Run “npm run dev” and open the HTTP address shown in the terminal.',
        fr: 'Le formulaire ne peut pas être testé depuis un fichier HTML local. Lancez « npm run dev » puis ouvrez l’adresse HTTP affichée dans le terminal.',
        ar: 'لا يمكن اختبار النموذج من ملف HTML محلي. شغّل « npm run dev » ثم افتح عنوان HTTP الظاهر في الطرفية.'
      };
      const offlineMessages = {
        en: 'You appear to be offline. Please check your internet connection or message us on WhatsApp.',
        fr: 'Vous semblez hors ligne. Vérifiez votre connexion Internet ou contactez-nous sur WhatsApp.',
        ar: 'يبدو أنك غير متصل بالإنترنت. يرجى التحقق من الاتصال أو مراسلتنا عبر واتساب.'
      };
      const errorMessages = {
        en: 'Your message could not be sent. Please try again or contact us on WhatsApp.',
        fr: 'Votre message n’a pas pu être envoyé. Réessayez ou contactez-nous sur WhatsApp.',
        ar: 'تعذر إرسال رسالتك. حاول مرة أخرى أو تواصل معنا عبر واتساب.'
      };
      const showError = (message) => {
        let status = form.querySelector('.form-status');
        if (!status) {
          status = document.createElement('p');
          status.className = 'form-status is-error';
          status.setAttribute('role', 'alert');
          status.setAttribute('tabindex', '-1');
          form.append(status);
        }
        status.textContent = message;
        status.focus();
      };

      if (window.location.protocol === 'file:') {
        showError(localMessages[language] || localMessages.en);
        return;
      }

      if (navigator.onLine === false) {
        showError(offlineMessages[language] || offlineMessages.en);
        return;
      }

      const nameInput = form.querySelector('input[name="name"]');
      if (nameInput && nameInput.value.trim().length < 2) {
        const nameErrors = {
          en: 'Please enter your name (at least 2 characters).',
          fr: 'Veuillez saisir votre nom (au moins 2 caractères).',
          ar: 'يرجى إدخال اسمك (حرفين على الأقل).'
        };
        const msg = nameErrors[language] || nameErrors.en;
        setFieldError(nameInput, msg);
        showError(msg);
        nameInput.focus();
        return;
      }

      const emailInput = form.querySelector('input[type="email"]');
      if (emailInput && emailInput.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
        const emailErrors = {
          en: 'Please enter a valid email address.',
          fr: 'Veuillez saisir une adresse email valide.',
          ar: 'يرجى إدخال بريد إلكتروني صالح.'
        };
        const msg = emailErrors[language] || emailErrors.en;
        setFieldError(emailInput, msg);
        showError(msg);
        emailInput.focus();
        return;
      }

      const phoneInput = form.querySelector('input[type="tel"]');
      if (phoneInput) {
        const rawPhone = phoneInput.value.replace(/[\s\-\(\)\.]/g, '');
        const moroccoRegex = /^(?:(?:\+?212)|0)[5-7]\d{8}$/;
        if (!moroccoRegex.test(rawPhone)) {
          const phoneErrors = {
            en: 'Please enter a valid Moroccan phone number (e.g. 06 12 34 56 78 or +212 612 345 678).',
            fr: 'Veuillez saisir un numéro de téléphone marocain valide (ex. 06 12 34 56 78 ou +212 612 345 678).',
            ar: 'يرجى إدخال رقم هاتف مغربي صالح (مثال: 0612345678 أو 212612345678+).'
          };
          const msg = phoneErrors[language] || phoneErrors.en;
          setFieldError(phoneInput, msg);
          showError(msg);
          phoneInput.focus();
          return;
        }
        clearFieldError(phoneInput);
      }

      if (serviceSelect && !serviceSelect.value) {
        const svcErrors = {
          en: 'Please select a service or package.',
          fr: 'Veuillez sélectionner un service ou un pack.',
          ar: 'يرجى اختيار الخدمة أو الباقة المطلوبة.'
        };
        const msg = svcErrors[language] || svcErrors.en;
        setFieldError(serviceSelect, msg);
        showError(msg);
        serviceSelect.focus();
        return;
      }

      const msgInput = form.querySelector('textarea[name="message"]');
      if (msgInput && msgInput.required && msgInput.value.trim().length < 8) {
        const msgErrors = {
          en: 'Please add a short description of your project (at least 8 characters).',
          fr: 'Veuillez décrire brièvement votre projet (au moins 8 caractères).',
          ar: 'يرجى كتابة نبذة قصيرة عن مشروعك (8 أحرف على الأقل).'
        };
        const msg = msgErrors[language] || msgErrors.en;
        setFieldError(msgInput, msg);
        showError(msg);
        msgInput.focus();
        return;
      }

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.setAttribute('aria-busy', 'true');
        submitButton.textContent = submittingLabels[language] || submittingLabels.en;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        const useCors = form.dataset.cors === 'true';
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          mode: useCors ? 'cors' : 'no-cors',
          redirect: 'follow',
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        if (useCors && !response.ok) throw new Error(`HTTP ${response.status}`);
        window.location.href = form.dataset.success || 'thank-you.html';
      } catch (error) {
        clearTimeout(timeoutId);
        showError(errorMessages[language] || errorMessages.en);
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.removeAttribute('aria-busy');
          submitButton.textContent = originalLabel;
        }
      }
    });

    const whatsappQuoteBtn = form.querySelector('[data-whatsapp-quote]');
    if (whatsappQuoteBtn) {
      const budgetSelect = form.querySelector('select[name="budget"]');
      const updateWhatsappHref = () => {
        const name = form.querySelector('input[name="name"]')?.value.trim() || '';
        const phone = form.querySelector('input[name="phone"]')?.value.trim() || '';
        const service = serviceSelect?.value || selectedPack || selectedType || '';
        const budget = budgetSelect?.value || '';
        const msg = form.querySelector('textarea[name="message"]')?.value.trim() || '';
        const greetings = {
          en: 'Hello Web4U, I want a free mockup and quote for my business.',
          fr: 'Bonjour Web4U, je veux une maquette gratuite et un devis pour mon entreprise.',
          ar: 'مرحباً Web4U، أود الحصول على نموذج مجاني وعرض سعر لمشروعي.'
        };
        const labelsMap = {
          en: { name: 'Name', phone: 'Phone', service: 'Service', budget: 'Budget', details: 'Details' },
          fr: { name: 'Nom', phone: 'Téléphone', service: 'Service', budget: 'Budget', details: 'Détails' },
          ar: { name: 'الاسم', phone: 'الهاتف', service: 'الخدمة', budget: 'الميزانية', details: 'التفاصيل' }
        };
        const lbl = labelsMap[language] || labelsMap.fr;
        const parts = [greetings[language] || greetings.fr];
        if (name) parts.push(`${lbl.name}: ${name}`);
        if (phone) parts.push(`${lbl.phone}: ${phone}`);
        if (service) parts.push(`${lbl.service}: ${service}`);
        if (budget) parts.push(`${lbl.budget}: ${budget}`);
        if (msg) parts.push(`${lbl.details}: ${msg}`);
        whatsappQuoteBtn.href = `https://wa.me/212694360941?text=${encodeURIComponent(parts.join('\n'))}`;
      };
      updateWhatsappHref();
      form.addEventListener('input', updateWhatsappHref);
      form.addEventListener('change', updateWhatsappHref);
    }

    window.addEventListener('pageshow', () => {
      if (!submitButton) return;
      submitButton.disabled = false;
      submitButton.removeAttribute('aria-busy');
      submitButton.textContent = originalLabel;
    });
  });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!reduceMotion) {
    document.documentElement.classList.add('motion-ready');

    const revealTargets = [
      ...document.querySelectorAll('[data-aos], .section-heading, .page-hero .container, .blog-hero-grid')
    ];

    revealTargets.forEach((element, index) => {
      element.setAttribute('data-reveal', element.dataset.aos?.includes('left') ? 'left' : element.dataset.aos?.includes('right') ? 'right' : 'up');
      const declaredDelay = Number.parseInt(element.dataset.aosDelay || '0', 10);
      element.style.setProperty('--reveal-delay', `${Math.min(declaredDelay || (index % 4) * 45, 240)}ms`);
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -3% 0px' });

    revealTargets.forEach((element) => revealObserver.observe(element));
  }

  if (canHover && !reduceMotion) {
    let spotlightFrame;
    document.addEventListener('pointermove', (event) => {
      if (spotlightFrame) cancelAnimationFrame(spotlightFrame);
      spotlightFrame = requestAnimationFrame(() => {
        document.documentElement.style.setProperty('--cursor-x', `${event.clientX}px`);
        document.documentElement.style.setProperty('--cursor-y', `${event.clientY}px`);
      });
    }, { passive: true });

    const tiltTargets = document.querySelectorAll('.glass-card, .journal-card, .issue-card');
    tiltTargets.forEach((card) => {
      card.classList.add('tilt-card');
      card.addEventListener('pointermove', (event) => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        card.style.setProperty('--pointer-x', `${x * 100}%`);
        card.style.setProperty('--pointer-y', `${y * 100}%`);
        card.style.setProperty('--tilt-x', `${(0.5 - y) * 8}deg`);
        card.style.setProperty('--tilt-y', `${(x - 0.5) * 10}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });

    document.querySelectorAll('.hero-media').forEach((media) => {
      media.addEventListener('pointermove', (event) => {
        const bounds = media.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        media.style.setProperty('--hero-tilt-x', `${(0.5 - y) * 5}deg`);
        media.style.setProperty('--hero-tilt-y', `${(x - 0.5) * 7}deg`);
      });
      media.addEventListener('pointerleave', () => {
        media.style.setProperty('--hero-tilt-x', '0deg');
        media.style.setProperty('--hero-tilt-y', '0deg');
      });
    });

    document.querySelectorAll('.btn').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const bounds = button.getBoundingClientRect();
        button.style.setProperty('--magnetic-x', `${(event.clientX - bounds.left - bounds.width / 2) * 0.08}px`);
        button.style.setProperty('--magnetic-y', `${(event.clientY - bounds.top - bounds.height / 2) * 0.12}px`);
      });
      button.addEventListener('pointerleave', () => {
        button.style.setProperty('--magnetic-x', '0px');
        button.style.setProperty('--magnetic-y', '0px');
      });
    });
  }

  const filterButtons = document.querySelectorAll('.portfolio-filters [data-filter]');
  const filterCards = document.querySelectorAll('.portfolio-filter-grid [data-category]');
  if (filterButtons.length && filterCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.filter;
        filterButtons.forEach((item) => {
          const active = item === btn;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', String(active));
        });
        filterCards.forEach((card) => {
          const categories = (card.dataset.category || '').split(/\s+/);
          const visible = target === 'all' || categories.includes(target);
          card.classList.toggle('is-hidden', !visible);
        });
      });
    });
  }

  const caseModal = document.querySelector('.case-modal');
  const modalTriggers = document.querySelectorAll('[data-case-modal]');
  if (caseModal && modalTriggers.length) {
    const closeBtn = caseModal.querySelector('.case-modal-close');
    const backdropEl = caseModal.querySelector('.case-modal-backdrop');
    const titleEl = caseModal.querySelector('[data-modal-title]');
    const badgeEl = caseModal.querySelector('[data-modal-sector]');
    const cityEl = caseModal.querySelector('[data-modal-city]');
    const previewWrap = caseModal.querySelector('[data-modal-preview]');
    const previewImg = caseModal.querySelector('[data-modal-img]');
    const summaryEl = caseModal.querySelector('[data-modal-summary]');
    const listEl = caseModal.querySelector('[data-modal-deliverables]');
    const visitLink = caseModal.querySelector('[data-modal-visit]');
    const quoteLink = caseModal.querySelector('[data-modal-quote]');
    let lastTrigger = null;

    const closeCaseModal = () => {
      caseModal.classList.remove('is-open');
      caseModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      lastTrigger?.focus();
    };

    modalTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        lastTrigger = trigger;
        if (titleEl) titleEl.textContent = trigger.dataset.title || '';
        if (badgeEl) badgeEl.textContent = trigger.dataset.sector || '';
        if (cityEl) cityEl.textContent = trigger.dataset.city || '';
        if (previewWrap && previewImg) {
          if (trigger.dataset.img) {
            previewImg.src = trigger.dataset.img;
            previewImg.alt = trigger.dataset.title || '';
            previewWrap.hidden = false;
          } else {
            previewWrap.hidden = true;
          }
        }
        if (summaryEl) summaryEl.textContent = trigger.dataset.summary || '';
        if (listEl) {
          listEl.replaceChildren();
          (trigger.dataset.deliverables || '').split('|').filter(Boolean).forEach((item) => {
            const li = document.createElement('li');
            li.textContent = item.trim();
            listEl.append(li);
          });
        }
        if (visitLink) {
          if (trigger.dataset.url) {
            visitLink.href = trigger.dataset.url;
            visitLink.hidden = false;
          } else {
            visitLink.hidden = true;
          }
        }
        if (quoteLink && trigger.dataset.quoteUrl) {
          quoteLink.href = trigger.dataset.quoteUrl;
        }
        caseModal.classList.add('is-open');
        caseModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        closeBtn?.focus();
      });
    });

    closeBtn?.addEventListener('click', closeCaseModal);
    backdropEl?.addEventListener('click', closeCaseModal);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && caseModal.classList.contains('is-open')) closeCaseModal();
    });
  }

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    const original = btn.textContent;
    const copiedMap = { en: 'Copied ✓', fr: 'Copié ✓', ar: 'تم النسخ ✓' };
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copyEmail || 'contact@agenceweb4u.com';
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = copiedMap[language] || copiedMap.en;
        btn.classList.add('is-copied');
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('is-copied');
        }, 2000);
      } catch {
        window.location.href = `mailto:${value}`;
      }
    });
  });

  const quickLinks = [...document.querySelectorAll('.services-quick-nav a[href^="#"]')];
  if (quickLinks.length && 'IntersectionObserver' in window) {
    const sections = quickLinks
      .map((a) => ({ link: a, target: document.querySelector(a.getAttribute('href')) }))
      .filter((item) => item.target);
    if (sections.length) {
      const navObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          sections.forEach((s) => s.link.classList.toggle('is-active', s.target === entry.target));
        });
      }, { rootMargin: '-25% 0px -60% 0px' });
      sections.forEach((s) => navObserver.observe(s.target));
    }
  }

})();
