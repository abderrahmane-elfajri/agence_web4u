(function () {
  const root = document.documentElement;
  const language = (root.lang || 'fr').toLowerCase().split('-')[0];
  const isRtl = root.dir === 'rtl' || language === 'ar';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none)').matches;

  root.removeAttribute('data-theme');
  root.style.colorScheme = 'light';

  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const stickyCta = document.querySelector('.sticky-cta');
  const mainEl = document.getElementById('main-content');

  // Top 3px scroll-progress bar (P2) & Back-to-Top button (UX fix)
  let progressBar = null;
  if (header && !reduceMotion) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.prepend(progressBar);
  }

  let backToTop = document.querySelector('.back-to-top');
  if (!backToTop && document.querySelector('footer.footer')) {
    const topLabels = {
      fr: 'Haut de page',
      en: 'Back to top',
      ar: 'العودة إلى الأعلى'
    };
    backToTop = document.createElement('button');
    backToTop.type = 'button';
    backToTop.className = 'back-to-top';
    backToTop.setAttribute('aria-label', topLabels[language] || topLabels.fr);
    backToTop.setAttribute('title', topLabels[language] || topLabels.fr);
    backToTop.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>';
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    document.body.append(backToTop);
  }

  // Header scroll state, scroll-progress width (scaleX), and floating controls visibility
  const footerContainer = document.querySelector('footer.footer');
  const waFloat = document.querySelector('.whatsapp-float');
  let footerVisible = false;
  let rafScroll = 0;
  const syncScrollUI = () => {
    rafScroll = 0;
    const y = window.scrollY;
    header?.classList.toggle('scrolled', y > 24);
    const inFooterZone = footerContainer ? footerContainer.getBoundingClientRect().top < window.innerHeight - 16 : footerVisible;
    const isInputFocused = Boolean(document.activeElement && document.activeElement.matches('input:not([type="hidden"]), select, textarea'));
    backToTop?.classList.toggle('is-visible', y > 450 && !inFooterZone);
    waFloat?.classList.toggle('is-hidden-footer', inFooterZone);
    waFloat?.classList.toggle('is-hidden-form', isInputFocused);

    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      progressBar.classList.toggle('is-active', y > 36);
    }
  };

  syncScrollUI();
  window.addEventListener('scroll', () => {
    if (!rafScroll) rafScroll = requestAnimationFrame(syncScrollUI);
  }, { passive: true });
  window.addEventListener('resize', syncScrollUI, { passive: true });

  // Mobile Sticky Bar (P0): Shows after scrolling past hero CTAs;
  // hides cleanly on initial hero top, inside contact form, footer zone, or keyboard/input focus.
  if (stickyCta) {
    let formVisible = false;
    let inputFocused = false;
    let keyboardOpen = false;
    const initialViewportHeight = window.innerHeight;

    const updateStickyVisibility = () => {
      const heroThreshold = window.scrollY < 240;
      const inFooterZone = footerContainer ? footerContainer.getBoundingClientRect().top < window.innerHeight - 16 : footerVisible;
      const shouldHide = heroThreshold || formVisible || inFooterZone || inputFocused || keyboardOpen;
      stickyCta.classList.toggle('is-hidden', shouldHide);
      stickyCta.setAttribute('aria-hidden', String(shouldHide));
    };

    window.addEventListener('scroll', updateStickyVisibility, { passive: true });
    window.addEventListener('resize', updateStickyVisibility, { passive: true });

    if (footerContainer && 'IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        footerVisible = Boolean(entries[0]?.isIntersecting);
        updateStickyVisibility();
        syncScrollUI();
      }, { threshold: 0.02 }).observe(footerContainer);
    }

    const formContainer = document.querySelector('.contact-form-card, form[data-async-form]');
    if (formContainer && 'IntersectionObserver' in window) {
      const formObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          formVisible = entry.isIntersecting;
          updateStickyVisibility();
        });
      }, { threshold: 0.12 });
      formObserver.observe(formContainer);
    }

    const isFormControl = (el) => Boolean(el && el.matches('input:not([type="hidden"]), select, textarea'));
    document.addEventListener('focusin', (event) => {
      if (isFormControl(event.target)) {
        inputFocused = true;
        updateStickyVisibility();
        syncScrollUI();
      }
    });
    document.addEventListener('focusout', () => {
      setTimeout(() => {
        inputFocused = isFormControl(document.activeElement);
        updateStickyVisibility();
        syncScrollUI();
      }, 90);
    });

    if (window.visualViewport) {
      const onViewportResize = () => {
        const diff = initialViewportHeight - window.visualViewport.height;
        keyboardOpen = diff > 140;
        updateStickyVisibility();
      };
      window.visualViewport.addEventListener('resize', onViewportResize);
    }

    updateStickyVisibility();
  }

  // Mobile Full-Screen Menu
  if (menuToggle && navLinks) {
    if (!navLinks.id) navLinks.id = 'primary-navigation';
    menuToggle.setAttribute('aria-controls', navLinks.id);
    const mobileMenu = window.matchMedia('(max-width: 900px)');
    const menuLabelMap = {
      fr: { open: 'Ouvrir la navigation', close: 'Fermer la navigation' },
      en: { open: 'Open navigation', close: 'Close navigation' },
      ar: { open: 'فتح القائمة', close: 'إغلاق القائمة' }
    };
    const menuLabels = menuLabelMap[language] || menuLabelMap.fr;
    const focusableSelector = 'a[href], button:not([disabled])';

    let backdrop = document.querySelector('.menu-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'menu-backdrop';
      document.body.append(backdrop);
    }

    const drawerActionLabels = {
      fr: { quote: 'Devis gratuit', whatsapp: 'WhatsApp direct' },
      en: { quote: 'Free Quote', whatsapp: 'WhatsApp Chat' },
      ar: { quote: 'عرض سعر مجاني', whatsapp: 'تواصل عبر واتساب' }
    };
    const drawerWaMsgs = {
      fr: 'Bonjour%20Web4U%2C%20je%20veux%20une%20maquette%20gratuite%20pour%20mon%20entreprise.',
      en: 'Hello%20Web4U%2C%20I%20want%20a%20free%20mockup%20for%20my%20business.',
      ar: '%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%20Web4U%D8%8C%20%D8%A3%D8%B1%D9%8A%D8%AF%20%D9%86%D9%85%D9%88%D8%B0%D8%AC%D8%A7%D9%8B%20%D9%85%D8%AC%D8%A7%D9%86%D9%8A%D8%A7%D9%8B%20%D9%84%D9%85%D8%B4%D8%B1%D9%88%D8%B9%D9%8A.'
    };
    const drawerLabels = drawerActionLabels[language] || drawerActionLabels.fr;
    const navContactHref = navLinks.querySelector('a[data-page="contact.html"]')?.getAttribute('href')
      || (window.location.pathname.includes('/insights/') ? '../contact.html' : 'contact.html');
    const drawerWaHref = `https://wa.me/212694360941?text=${drawerWaMsgs[language] || drawerWaMsgs.fr}`;
    const headerLangSwitcher = document.querySelector('.lang-switcher');

    let drawerActions = navLinks.querySelector('.nav-drawer-actions');
    if (!drawerActions) {
      drawerActions = document.createElement('div');
      drawerActions.className = 'nav-drawer-actions';
      drawerActions.innerHTML = `
        <a href="${drawerWaHref}" target="_blank" rel="noopener" class="btn btn-outline">${drawerLabels.whatsapp}</a>
        <a href="${navContactHref}" class="btn btn-primary">${drawerLabels.quote}</a>
      `;
      if (headerLangSwitcher) {
        const drawerLang = document.createElement('div');
        drawerLang.className = 'drawer-lang-switcher';
        drawerLang.setAttribute('aria-label', headerLangSwitcher.getAttribute('aria-label') || 'Language switcher');
        headerLangSwitcher.querySelectorAll('a').forEach((langLink) => {
          drawerLang.append(langLink.cloneNode(true));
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
      link.addEventListener('click', () => setMenuState(false));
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

  // Active Navigation Highlight (including parent-section mapping for subpages)
  const fullPath = (window.location.pathname || '/').toLowerCase();
  const rawFile = fullPath.split('/').pop() || 'index.html';
  const activeTarget = fullPath.includes('/insights/')
    ? 'blog.html'
    : rawFile.startsWith('etude-cas-')
      ? 'portfolio.html'
      : ['offres.html', 'creation-site-web-casablanca.html', 'agence-marketing-digital-casablanca.html'].includes(rawFile)
        ? 'services.html'
        : rawFile;

  document.querySelectorAll('.nav-links a').forEach((link) => {
    const linkPath = new URL(link.href, window.location.href).pathname.split('/').pop() || 'index.html';
    if (linkPath === activeTarget && !['404.html', 'thank-you.html'].includes(rawFile)) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });

  // Clay Motion Choreography: Masked Headlines, Section Reveals & Staggered Cards
  if (!reduceMotion) {
    root.classList.add('motion-ready');

    // Wrap below-the-fold editorial headlines in masked slide-up reveal spans (safe for RTL & inline gold accents)
    const headlineTargets = [
      ...document.querySelectorAll('main > section:not(.hero):not(.page-hero):not(.blog-hero) .section-title, .clay-cap-lead, .clay-3d-banner h2, .cta-banner h2, .pricing-heading h2, .editorial-cta h2')
    ];
    headlineTargets.forEach((hEl, idx) => {
      if (hEl.querySelector('.clay-line-mask')) return;
      const onlySafeInline = [...hEl.children].every((c) => c.tagName === 'SPAN' || c.tagName === 'BR');
      if (!onlySafeInline) return;
      const html = hEl.innerHTML;
      hEl.innerHTML = `<span class="clay-line-mask"><span class="clay-line-inner" style="--line-delay:${(idx % 3) * 55}ms">${html}</span></span>`;
    });

    const revealContainers = [
      ...document.querySelectorAll('main > section:not(.hero):not(.page-hero):not(.blog-hero) .container, main article .container.article-shell.section')
    ];
    const staggerEls = [
      ...document.querySelectorAll('.service-pillar-card, .clay-case, .journal-card, .price-card, .team-card, .clay-step-clean, .sector-promise-card, .maquette-step, .clay-cap-item, .faq-item')
    ];
    staggerEls.forEach((el, idx) => {
      el.setAttribute('data-reveal', 'stagger');
      el.style.setProperty('--reveal-delay', `${(idx % 4) * 65}ms`);
    });
    revealContainers.forEach((el) => el.setAttribute('data-reveal', 'up'));

    const allReveals = [...new Set([...revealContainers, ...staggerEls])];
    if (allReveals.length) {
      if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              entry.target.querySelectorAll('.clay-line-inner').forEach((ln) => ln.classList.add('is-visible'));
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0, rootMargin: '140px 0px 140px 0px' });

        allReveals.forEach((el) => revealObserver.observe(el));

        const ensureVisible = () => {
          const triggerBottom = window.innerHeight + 160;
          allReveals.forEach((el) => {
            if (el.classList.contains('is-revealed')) {
              el.querySelectorAll('.clay-line-inner:not(.is-visible)').forEach((ln) => ln.classList.add('is-visible'));
              return;
            }
            const rect = el.getBoundingClientRect();
            if (rect.top <= triggerBottom) {
              el.classList.add('is-revealed');
              el.querySelectorAll('.clay-line-inner').forEach((ln) => ln.classList.add('is-visible'));
              revealObserver.unobserve(el);
            }
          });
        };
        requestAnimationFrame(ensureVisible);
        window.addEventListener('scroll', ensureVisible, { passive: true });
        window.addEventListener('resize', ensureVisible, { passive: true });
        setTimeout(ensureVisible, 350);
      } else {
        allReveals.forEach((el) => {
          el.classList.add('is-revealed');
          el.querySelectorAll('.clay-line-inner').forEach((ln) => ln.classList.add('is-visible'));
        });
      }
    }
  }

  // Client Proof Marquee: pause cleanly on tap / touch as well as hover/focus
  document.querySelectorAll('.proof-marquee').forEach((marquee) => {
    marquee.addEventListener('click', () => {
      if (isTouchDevice) marquee.classList.toggle('is-paused');
    });
    marquee.addEventListener('touchstart', () => {
      marquee.classList.add('is-paused');
    }, { passive: true });
    marquee.addEventListener('touchend', () => {
      setTimeout(() => marquee.classList.remove('is-paused'), 1200);
    }, { passive: true });
  });

  // Count-Up Real Facts Only (7-12 jours · 3 langues · 24h), 800ms once when visible
  const countUpEls = document.querySelectorAll('[data-countup]');
  if (countUpEls.length && !reduceMotion && 'IntersectionObserver' in window) {
    const animateCount = (el) => {
      const mode = el.dataset.countup;
      const suffix = el.dataset.suffix || '';
      const duration = 800;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - elapsed, 3);

        if (mode === 'range') {
          const fromTarget = Number.parseInt(el.dataset.from || '7', 10);
          const toTarget = Number.parseInt(el.dataset.to || '12', 10);
          const v1 = Math.max(1, Math.round(eased * fromTarget));
          const v2 = Math.max(v1, Math.round(eased * toTarget));
          el.textContent = `${v1}–${v2}${suffix}`;
        } else {
          const target = Number.parseInt(el.dataset.target || '0', 10);
          const val = Math.max(1, Math.round(eased * target));
          el.textContent = `${val}${suffix}`;
        }

        if (elapsed < 1) {
          requestAnimationFrame(step);
        } else if (el.dataset.finalText) {
          el.textContent = el.dataset.finalText;
        }
      };

      requestAnimationFrame(step);
    };

    const countObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    countUpEls.forEach((el) => {
      el.dataset.finalText = el.textContent.trim();
      countObserver.observe(el);
    });
  }

  // Interactive Before / After Drag Slider (Mouse, Touch & Keyboard Arrows)
  document.querySelectorAll('.ba-slider').forEach((slider) => {
    const handle = slider.querySelector('.ba-handle');
    if (!handle) return;

    const setPosition = (pct) => {
      const clamped = Math.max(6, Math.min(94, pct));
      slider.style.setProperty('--pos', `${clamped}%`);
      handle.setAttribute('aria-valuenow', String(Math.round(clamped)));
    };

    const updateFromClientX = (clientX) => {
      const rect = slider.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = isRtl
        ? (rect.right - clientX) / rect.width
        : (clientX - rect.left) / rect.width;
      setPosition(ratio * 100);
    };

    let dragging = false;
    slider.addEventListener('pointerdown', (event) => {
      dragging = true;
      handle.focus({ preventScroll: true });
      slider.setPointerCapture?.(event.pointerId);
      updateFromClientX(event.clientX);
    });

    slider.addEventListener('pointermove', (event) => {
      if (dragging) updateFromClientX(event.clientX);
    });

    const stopDrag = (event) => {
      if (dragging) {
        dragging = false;
        slider.releasePointerCapture?.(event.pointerId);
      }
    };
    slider.addEventListener('pointerup', stopDrag);
    slider.addEventListener('pointercancel', stopDrag);

    handle.addEventListener('keydown', (event) => {
      const current = Number.parseFloat(handle.getAttribute('aria-valuenow') || '52');
      const delta = isRtl ? -5 : 5;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setPosition(current + delta);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setPosition(current - delta);
      } else if (event.key === 'Home') {
        event.preventDefault();
        setPosition(10);
      } else if (event.key === 'End') {
        event.preventDefault();
        setPosition(90);
      }
    });
  });

  // Portfolio Cards Mobile Two-Tap State (1st tap reveals hover/gold state + "Voir le site", 2nd tap opens link)
  if (isTouchDevice) {
    const portfolioCardLinks = document.querySelectorAll('.clay-case .clay-case-media');
    portfolioCardLinks.forEach((mediaLink) => {
      mediaLink.addEventListener('click', (event) => {
        const card = mediaLink.closest('.clay-case');
        if (!card) return;
        if (!card.classList.contains('is-tapped')) {
          event.preventDefault();
          document.querySelectorAll('.clay-case.is-tapped').forEach((other) => {
            if (other !== card) other.classList.remove('is-tapped');
          });
          card.classList.add('is-tapped');
        }
      });
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.clay-case')) {
        document.querySelectorAll('.clay-case.is-tapped').forEach((card) => card.classList.remove('is-tapped'));
      }
    });
  }

  // FAQ & Capabilities Accordions: True Smooth Height WAAPI Animation (380ms cubic-bezier) + Single-Open
  document.querySelectorAll('.faq-accordion, .clay-cap-accordion').forEach((accordion) => {
    const items = [...accordion.querySelectorAll('details')];
    const animMap = new WeakMap();

    const animateClose = (el) => {
      const summary = el.querySelector('summary');
      if (!summary || !el.open) return;
      animMap.get(el)?.cancel();
      if (reduceMotion || typeof el.animate !== 'function') {
        el.open = false;
        return;
      }
      el.classList.add('is-animating');
      const startH = `${el.offsetHeight}px`;
      const endH = `${summary.offsetHeight}px`;
      const anim = el.animate([{ height: startH }, { height: endH }], {
        duration: 340,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)'
      });
      animMap.set(el, anim);
      anim.onfinish = () => {
        el.open = false;
        el.style.height = '';
        el.classList.remove('is-animating');
      };
      anim.oncancel = () => {
        el.style.height = '';
        el.classList.remove('is-animating');
      };
    };

    const animateOpen = (el) => {
      const summary = el.querySelector('summary');
      if (!summary) return;
      items.forEach((other) => {
        if (other !== el && other.open) animateClose(other);
      });
      animMap.get(el)?.cancel();
      if (reduceMotion || typeof el.animate !== 'function') {
        el.open = true;
        return;
      }
      el.classList.add('is-animating');
      el.style.height = `${el.offsetHeight}px`;
      el.open = true;
      requestAnimationFrame(() => {
        const startH = `${summary.offsetHeight}px`;
        const endH = `${el.scrollHeight}px`;
        el.style.height = '';
        const anim = el.animate([{ height: startH }, { height: endH }], {
          duration: 380,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)'
        });
        animMap.set(el, anim);
        anim.onfinish = () => el.classList.remove('is-animating');
        anim.oncancel = () => el.classList.remove('is-animating');
      });
    };

    items.forEach((item) => {
      const summary = item.querySelector('summary');
      summary?.addEventListener('click', (event) => {
        if (reduceMotion || typeof item.animate !== 'function') {
          if (!item.open) {
            items.forEach((other) => {
              if (other !== item && other.open) other.open = false;
            });
          }
          return;
        }
        event.preventDefault();
        if (item.open) {
          animateClose(item);
        } else {
          animateOpen(item);
        }
      });
    });
  });

  // WhatsApp Float Soft Pulse: Stops permanently for session once user interacts
  if (waFloat) {
    try {
      if (sessionStorage.getItem('web4u_wa_interacted') === '1') {
        waFloat.classList.add('is-interacted');
      }
    } catch {}

    document.querySelectorAll('a[href*="wa.me"], .whatsapp-float').forEach((waLink) => {
      waLink.addEventListener('click', () => {
        waFloat.classList.add('is-interacted');
        try {
          sessionStorage.setItem('web4u_wa_interacted', '1');
        } catch {}
      }, { once: true });
    });
  }

  // Contact Form: 3 required fields (Name, Phone/WhatsApp, Service) + optional fields,
  // loading state, keeps typed text on error, in-page success panel with WhatsApp fallback.
  document.querySelectorAll('form[data-async-form]').forEach((form) => {
    const submitButton = form.querySelector('button[type="submit"]');
    const originalLabel = submitButton?.textContent;
    const submittingLabels = {
      fr: 'Envoi en cours…',
      en: 'Sending…',
      ar: 'جارٍ الإرسال…'
    };
    const selectedPack = new URLSearchParams(window.location.search).get('pack');
    const selectedService = new URLSearchParams(window.location.search).get('service');
    const selectedType = new URLSearchParams(window.location.search).get('type');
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
      const map = serviceMap[language] || serviceMap.fr;
      if (/all[- ]?in[- ]?one|tout[- ]en[- ]un|شاملة|متكاملة|growth pack|\+\s*smm\s*\+\s*seo/i.test(value)) return map.allinone;
      if (/website|site web|site|موقع|creation de site|création/i.test(value)) return map.website;
      if (/seo|référencement|تحسين|search/i.test(value)) return map.seo;
      if (/social|smm|réseaux|media|السوشيال|شبكات/i.test(value)) return map.social;
      if (/ads|meta|إعلانات/i.test(value)) return map.ads;
      if (/print|impression|طباعة|مطبوع|packaging/i.test(value)) return map.print;
      if (/brand|branding|هوية/i.test(value)) return map.branding;
      return map.digital;
    };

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
        const map = serviceMap[language] || serviceMap.fr;
        const suggestedService = exactOption?.value || map[svcNorm] || resolveService(selectedPack || selectedType || selectedService);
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
        packNotice.textContent = packLabels[language] || packLabels.fr;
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

    const whatsappQuoteBtn = form.querySelector('[data-whatsapp-quote]');
    const buildWhatsappUrl = () => {
      const name = form.querySelector('input[name="name"]')?.value.trim() || '';
      const phone = form.querySelector('input[name="phone"]')?.value.trim() || '';
      const service = serviceSelect?.value || selectedPack || selectedType || '';
      const budget = form.querySelector('select[name="budget"]')?.value || '';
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
      return `https://wa.me/212694360941?text=${encodeURIComponent(parts.join('\n'))}`;
    };

    if (whatsappQuoteBtn) {
      const updateWhatsappHref = () => {
        whatsappQuoteBtn.href = buildWhatsappUrl();
      };
      updateWhatsappHref();
      form.addEventListener('input', updateWhatsappHref);
      form.addEventListener('change', updateWhatsappHref);
    }

    const renderStatus = (type, html) => {
      let status = form.querySelector('.form-status');
      if (!status) {
        status = document.createElement('div');
        status.setAttribute('tabindex', '-1');
        form.append(status);
      }
      status.className = `form-status ${type}`;
      status.setAttribute('role', type === 'is-error' ? 'alert' : 'status');
      status.innerHTML = html;
      status.focus({ preventScroll: true });
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const waFallback = buildWhatsappUrl();

      const localMessages = {
        en: 'Form submission is inactive on local file:// URLs. Run "npm run dev" or write to us directly on WhatsApp.',
        fr: 'L’envoi ne fonctionne pas depuis un fichier local (file://). Lancez « npm run dev » ou écrivez-nous directement sur WhatsApp.',
        ar: 'لا يعمل إرسال النموذج عبر فتح الملف محلياً. تواصل معنا مباشرة عبر واتساب.'
      };
      const offlineMessages = {
        en: 'You appear to be offline. Your typed message is kept — check your connection or use WhatsApp.',
        fr: 'Vous semblez hors ligne. Vos informations sont conservées — vérifiez votre connexion ou passez par WhatsApp.',
        ar: 'يبدو أنك غير متصل بالإنترنت. بياناتك محفوظة — تحقق من الاتصال أو تواصل عبر واتساب.'
      };
      const errorMessages = {
        en: 'Could not submit right now. Your details are still filled above — try again or send via WhatsApp.',
        fr: 'L’envoi a échoué pour le moment. Vos informations restent saisies ci-dessus — réessayez ou envoyez sur WhatsApp.',
        ar: 'تعذر الإرسال حالياً. بياناتك لا تزال محفوظة أعلاه — أعد المحاولة أو أرسل عبر واتساب.'
      };
      const successMessages = {
        fr: 'Demande reçue ! Notre équipe vous répond sous 24h (Lun–Sam 09:00–19:00).',
        en: 'Request received! Our team will reply within 24h (Mon–Sat 09:00–19:00).',
        ar: 'تم استلام طلبك بنجاح! سيتواصل معك فريقنا خلال 24 ساعة.'
      };
      const waBtnText = {
        fr: 'Continuer sur WhatsApp →',
        en: 'Continue on WhatsApp →',
        ar: 'المتابعة عبر واتساب ←'
      };

      if (window.location.protocol === 'file:') {
        renderStatus('is-error', `<p>${localMessages[language] || localMessages.fr}</p><div class="mt-1"><a class="btn btn-primary" target="_blank" rel="noopener" href="${waFallback}">${waBtnText[language] || waBtnText.fr}</a></div>`);
        return;
      }

      if (navigator.onLine === false) {
        renderStatus('is-error', `<p>${offlineMessages[language] || offlineMessages.fr}</p><div class="mt-1"><a class="btn btn-primary" target="_blank" rel="noopener" href="${waFallback}">${waBtnText[language] || waBtnText.fr}</a></div>`);
        return;
      }

      const nameInput = form.querySelector('input[name="name"]');
      if (nameInput && nameInput.value.trim().length < 2) {
        const nameErrors = {
          en: 'Please enter your name (at least 2 characters).',
          fr: 'Veuillez saisir votre nom (au moins 2 caractères).',
          ar: 'يرجى إدخال اسمك (حرفين على الأقل).'
        };
        const msg = nameErrors[language] || nameErrors.fr;
        setFieldError(nameInput, msg);
        renderStatus('is-error', `<p>${msg}</p>`);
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
        const msg = emailErrors[language] || emailErrors.fr;
        setFieldError(emailInput, msg);
        renderStatus('is-error', `<p>${msg}</p>`);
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
          const msg = phoneErrors[language] || phoneErrors.fr;
          setFieldError(phoneInput, msg);
          renderStatus('is-error', `<p>${msg}</p>`);
          phoneInput.focus();
          return;
        }
        clearFieldError(phoneInput);
      }

      if (serviceSelect && !serviceSelect.value) {
        const svcErrors = {
          en: 'Please select a service or package.',
          fr: 'Veuillez sélectionner un service.',
          ar: 'يرجى اختيار الخدمة المطلوبة.'
        };
        const msg = svcErrors[language] || svcErrors.fr;
        setFieldError(serviceSelect, msg);
        renderStatus('is-error', `<p>${msg}</p>`);
        serviceSelect.focus();
        return;
      }

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.setAttribute('aria-busy', 'true');
        submitButton.textContent = submittingLabels[language] || submittingLabels.fr;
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
        renderStatus(
          'is-success',
          `<p><strong>${successMessages[language] || successMessages.fr}</strong></p><div class="mt-1"><a class="btn btn-primary" target="_blank" rel="noopener" href="${waFallback}">${waBtnText[language] || waBtnText.fr}</a></div>`
        );
        form.reset();
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.removeAttribute('aria-busy');
          submitButton.textContent = originalLabel;
        }
      } catch (error) {
        clearTimeout(timeoutId);
        renderStatus(
          'is-error',
          `<p>${errorMessages[language] || errorMessages.fr}</p><div class="mt-1"><a class="btn btn-primary" target="_blank" rel="noopener" href="${waFallback}">${waBtnText[language] || waBtnText.fr}</a></div>`
        );
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.removeAttribute('aria-busy');
          submitButton.textContent = originalLabel;
        }
      }
    });
  });

  // Portfolio Filter Buttons
  const filterButtons = document.querySelectorAll('[data-filter]');
  const filterCards = document.querySelectorAll('[data-category]');
  if (filterButtons.length && filterCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = btn.dataset.filter;
        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        filterCards.forEach((card) => {
          const categories = (card.dataset.category || '').split(/\s+/);
          const show = value === 'all' || categories.includes(value);
          card.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  // Case Detail Modal
  const caseModal = document.querySelector('.case-modal');
  if (caseModal) {
    if (caseModal.parentElement !== document.body) document.body.appendChild(caseModal);
    const dialogTitle = caseModal.querySelector('[data-modal-title]');
    const dialogSector = caseModal.querySelector('[data-modal-sector]');
    const dialogCity = caseModal.querySelector('[data-modal-city]');
    const dialogSummary = caseModal.querySelector('[data-modal-summary]');
    const dialogDeliverables = caseModal.querySelector('[data-modal-deliverables]');
    const dialogImg = caseModal.querySelector('[data-modal-img]');
    const dialogPreview = caseModal.querySelector('[data-modal-preview]');
    const dialogVisit = caseModal.querySelector('[data-modal-visit]');
    const dialogQuote = caseModal.querySelector('[data-modal-quote]');
    const closeBtn = caseModal.querySelector('.case-modal-close');
    const backdrop = caseModal.querySelector('.case-modal-backdrop');
    let lastTrigger = null;

    const closeCaseModal = () => {
      caseModal.classList.remove('is-open');
      caseModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      lastTrigger?.focus();
    };

    document.querySelectorAll('[data-case-modal]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        lastTrigger = trigger;
        const { title = '', sector = '', city = '', summary = '', deliverables = '', img = '', url = '', quoteUrl = '' } = trigger.dataset;
        if (dialogTitle) dialogTitle.textContent = title;
        if (dialogSector) dialogSector.textContent = sector;
        if (dialogCity) dialogCity.textContent = city;
        if (dialogSummary) dialogSummary.textContent = summary;
        if (dialogImg && dialogPreview) {
          if (img) {
            dialogImg.src = img;
            dialogImg.alt = title;
            dialogPreview.hidden = false;
          } else {
            dialogPreview.hidden = true;
          }
        }
        if (dialogVisit) {
          dialogVisit.href = url || '#';
          dialogVisit.style.display = url ? '' : 'none';
        }
        if (dialogQuote) {
          dialogQuote.href = quoteUrl || (url ? `contact.html?type=${encodeURIComponent(title)}` : 'contact.html');
          if (quoteUrl) {
            dialogQuote.target = '_blank';
            dialogQuote.rel = 'noopener noreferrer';
          } else {
            dialogQuote.removeAttribute('target');
            dialogQuote.removeAttribute('rel');
          }
        }
        if (dialogDeliverables) {
          dialogDeliverables.innerHTML = '';
          deliverables.split('|').filter(Boolean).forEach((item) => {
            const li = document.createElement('li');
            li.textContent = item.trim();
            dialogDeliverables.append(li);
          });
        }
        caseModal.classList.add('is-open');
        caseModal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        closeBtn?.focus();
      });
    });

    closeBtn?.addEventListener('click', closeCaseModal);
    backdrop?.addEventListener('click', closeCaseModal);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && caseModal.classList.contains('is-open')) closeCaseModal();
    });
  }

  // Copy Email Button
  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    const email = btn.dataset.copyEmail;
    const original = btn.textContent;
    btn.addEventListener('click', async () => {
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
        const copiedMap = { en: 'Copied!', fr: 'Copié !', ar: 'تم النسخ!' };
        btn.textContent = copiedMap[language] || copiedMap.fr;
        btn.classList.add('is-copied');
        setTimeout(() => {
          btn.textContent = original;
          btn.classList.remove('is-copied');
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  });

  // Services Quick Nav Scroll-Spy
  const quickNavLinks = [...document.querySelectorAll('.services-quick-nav a')];
  if (quickNavLinks.length && 'IntersectionObserver' in window) {
    const targetMap = new Map();
    quickNavLinks.forEach((link) => {
      const id = link.getAttribute('href')?.replace(/^#/, '');
      const sec = id ? document.getElementById(id) : null;
      if (sec) targetMap.set(sec, link);
    });
    const spy = new IntersectionObserver((entries) => {
      if (window.scrollY < 220) {
        quickNavLinks.forEach((l) => l.classList.remove('is-active'));
        return;
      }
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          quickNavLinks.forEach((l) => l.classList.remove('is-active'));
          targetMap.get(entry.target)?.classList.add('is-active');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    targetMap.forEach((_, sec) => spy.observe(sec));
    window.addEventListener('scroll', () => {
      if (window.scrollY < 220) {
        quickNavLinks.forEach((l) => l.classList.remove('is-active'));
      }
    }, { passive: true });
  }

  // P1-4 & P2-4: Contextual mobile sticky WhatsApp message + WhatsApp click attribution
  const pathName = (window.location.pathname || '/').toLowerCase();
  if (stickyCta) {
    const stickyWa = stickyCta.querySelector('a[href*="wa.me/"]');
    if (stickyWa) {
      let waContext = null;
      if (pathName.includes('creation-site-web')) {
        waContext = {
          fr: 'Bonjour Web4U, je souhaite une maquette gratuite pour la création de mon site web à Casablanca / Maroc.',
          en: 'Hello Web4U, I want a free mockup for custom website creation in Casablanca / Morocco.',
          ar: 'مرحباً Web4U، أريد نموذجاً مجانياً لتصميم موقع إلكتروني في الدار البيضاء / المغرب.'
        };
      } else if (pathName.includes('agence-marketing-digital')) {
        waContext = {
          fr: 'Bonjour Web4U, je souhaite un devis pour votre accompagnement marketing digital (Reels, SEO & Meta Ads).',
          en: 'Hello Web4U, I want a quote for digital marketing services (Reels, SEO & Meta Ads).',
          ar: 'مرحباً Web4U، أريد عرض سعر لخدمات التسويق الرقمي (ريلز، SEO وإعلانات ميتا).'
        };
      } else if (pathName.includes('etude-cas-') || pathName.includes('portfolio')) {
        waContext = {
          fr: 'Bonjour Web4U, j’ai consulté vos études de cas et je veux une maquette gratuite pour mon entreprise.',
          en: 'Hello Web4U, I viewed your case studies and would like a free mockup for my business.',
          ar: 'مرحباً Web4U، اطلعت على دراسات الحالة وأريد نموذجاً مجانياً لمشروعي.'
        };
      } else if (pathName.includes('services')) {
        waContext = {
          fr: 'Bonjour Web4U, je veux discuter de mes besoins (site web, SEO, Reels ou Ads) et demander une maquette.',
          en: 'Hello Web4U, I want to discuss my digital project needs (website, SEO, Reels, or Ads).',
          ar: 'مرحباً Web4U، أريد مناقشة احتياجاتي الرقمية وطلب نموذج مجاني.'
        };
      }
      if (waContext) {
        const msg = waContext[language] || waContext.fr;
        stickyWa.href = `https://wa.me/212694360941?text=${encodeURIComponent(msg)}`;
      }
    }
  }

  document.querySelectorAll('a[href*="wa.me/"]').forEach((link, idx) => {
    const locationTag = link.closest('.sticky-cta')
      ? 'sticky_mobile_bar'
      : link.classList.contains('whatsapp-float')
        ? 'floating_whatsapp_icon'
        : link.closest('footer')
          ? 'footer'
          : link.closest('.hero, .page-hero')
            ? 'hero_cta'
            : `page_cta_${idx + 1}`;
    link.dataset.waLocation = locationTag;

    link.addEventListener('click', () => {
      const payload = {
        event: 'whatsapp_click',
        page_path: window.location.pathname || '/',
        page_lang: language,
        button_location: locationTag,
        link_text: (link.textContent || link.getAttribute('aria-label') || 'WhatsApp').trim().slice(0, 60)
      };
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push(payload);
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'whatsapp_click', {
          page_path: payload.page_path,
          page_lang: payload.page_lang,
          button_location: payload.button_location
        });
      }
      try {
        window.dispatchEvent(new CustomEvent('web4u:whatsapp_click', { detail: payload }));
      } catch (_) {}
    });
  });

  // Desktop Magnetic Hover Cursor & Pills (Native OS/Compositor Scroll Unblocked)
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches && !isTouchDevice;

  if (!reduceMotion && hasFinePointer && window.innerWidth > 900) {
    // 1. Desktop Magnetic Floating Cursor Pill ("Voir ↗" / "View ↗" / "عرض ↗")
    const cursorLabels = { fr: 'Voir ↗', en: 'View ↗', ar: 'عرض ↗' };
    const cursorEl = document.createElement('div');
    cursorEl.className = 'clay-cursor';
    cursorEl.setAttribute('aria-hidden', 'true');
    cursorEl.textContent = cursorLabels[language] || cursorLabels.fr;
    document.body.append(cursorEl);

    let cx = -120;
    let cy = -120;
    let tx = -120;
    let ty = -120;
    let cursorVisible = false;
    let cursorRaf = 0;

    const tickCursor = () => {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cursorEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) scale(${cursorVisible ? 1 : 0.84})`;
      if (cursorVisible || Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) {
        cursorRaf = requestAnimationFrame(tickCursor);
      } else {
        cursorRaf = 0;
      }
    };

    document.addEventListener('pointermove', (event) => {
      const target = event.target.closest('.hero-browser-viewport, .clay-case-media, .journal-media, .featured-media');
      if (target) {
        tx = event.clientX + 16;
        ty = event.clientY + 16;
        if (!cursorVisible) {
          cursorVisible = true;
          cursorEl.classList.add('is-active');
        }
        if (!cursorRaf) cursorRaf = requestAnimationFrame(tickCursor);
      } else if (cursorVisible) {
        cursorVisible = false;
        cursorEl.classList.remove('is-active');
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      cursorVisible = false;
      cursorEl.classList.remove('is-active');
    });

    // 3. Subtle ±5px Magnetic Pull on Desktop Primary Pill Buttons
    document.querySelectorAll('.btn-clay-dark, .nav-cta, .clay-3d-banner .btn-primary, .cta-banner .btn-primary').forEach((btn) => {
      btn.addEventListener('pointermove', (event) => {
        const rect = btn.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dx = ((event.clientX - (rect.left + rect.width * 0.5)) / (rect.width * 0.5)) * 5;
        const dy = ((event.clientY - (rect.top + rect.height * 0.5)) / (rect.height * 0.5)) * 4;
        btn.style.transform = `translate3d(${dx.toFixed(2)}px, ${(dy - 1).toFixed(2)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // 4. Staggered Showcase Column Parallax & Footer Sculptural Wave Shift
  if (!reduceMotion) {
    const staggeredCards = [...document.querySelectorAll('.clay-showcase-grid.is-staggered > .clay-case:nth-child(2n)')];
    const footerEl = document.querySelector('footer.footer');
    let pxRaf = 0;

    const updateParallax = () => {
      pxRaf = 0;
      const vh = window.innerHeight || 900;
      if (window.innerWidth > 900) {
        for (const card of staggeredCards) {
          const r = card.getBoundingClientRect();
          const progress = Math.max(-1, Math.min(1, (r.top + r.height * 0.5 - vh * 0.5) / vh));
          card.style.setProperty('--clay-px-y', `${(progress * 26).toFixed(1)}px`);
        }
      }
      if (footerEl) {
        const fr = footerEl.getBoundingClientRect();
        if (fr.top < vh) {
          const vis = Math.max(0, Math.min(1, (vh - fr.top) / Math.max(fr.height, vh * 0.5)));
          footerEl.style.setProperty('--footer-shift', `${((vis - 0.5) * -28).toFixed(1)}px`);
        }
      }
    };

    updateParallax();
    window.addEventListener('scroll', () => {
      if (!pxRaf) pxRaf = requestAnimationFrame(updateParallax);
    }, { passive: true });
    window.addEventListener('resize', updateParallax, { passive: true });
  }
  // Option 1: Hero Desktop + Mobile Live Client Switcher
  document.querySelectorAll('.hero-device-stage').forEach((stage) => {
    const deskImg = stage.querySelector('[data-hero-desktop-img]');
    const mobImg = stage.querySelector('[data-hero-mobile-img]');
    const urlLabel = stage.querySelector('[data-hero-url]');
    const extLink = stage.querySelector('[data-hero-live-link]');
    const viewportLink = stage.querySelector('.hero-browser-viewport');
    const mobSiteLabel = stage.querySelector('[data-hero-mobile-label]');
    const mobLiveLinks = [...stage.querySelectorAll('[data-hero-mobile-live-link]')];
    const tabs = [...stage.querySelectorAll('[data-hero-tab]')];
    if (!deskImg || !mobImg || !tabs.length) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const src = tab.getAttribute('data-src');
        const mobSrc = tab.getAttribute('data-mob-src') || src;
        const alt = tab.getAttribute('data-alt') || '';
        const href = tab.getAttribute('data-href') || '#';
        const url = tab.getAttribute('data-url') || '';
        const width = tab.getAttribute('data-w') || '1440';
        const height = tab.getAttribute('data-h') || '688';
        const mobW = tab.getAttribute('data-mob-w') || '540';
        const mobH = tab.getAttribute('data-mob-h') || '1050';

        tabs.forEach((t) => {
          const isCurrent = t === tab;
          t.classList.toggle('is-active', isCurrent);
          t.setAttribute('aria-selected', String(isCurrent));
        });

        if (src) {
          deskImg.setAttribute('src', src);
          deskImg.setAttribute('alt', alt);
          deskImg.setAttribute('width', width);
          deskImg.setAttribute('height', height);
        }
        if (mobSrc) {
          mobImg.setAttribute('src', mobSrc);
          mobImg.setAttribute('alt', alt);
          mobImg.setAttribute('width', mobW);
          mobImg.setAttribute('height', mobH);
          mobImg.style.objectPosition = 'top center';
        }
        if (urlLabel) urlLabel.textContent = url;
        if (mobSiteLabel) mobSiteLabel.textContent = url;
        if (extLink) extLink.setAttribute('href', href);
        if (viewportLink) viewportLink.setAttribute('href', href);
        mobLiveLinks.forEach((link) => link.setAttribute('href', href));
      });
    });
  });

  // Mobile Pack Tabs Switcher (#packs-preview on <= 768px)
  document.querySelectorAll('#packs-preview').forEach((section) => {
    const packTabs = [...section.querySelectorAll('[data-pack-tab]')];
    const cards = [...section.querySelectorAll('.pricing-grid > .price-card')];
    if (!packTabs.length || !cards.length) return;

    packTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-pack-tab'));
        packTabs.forEach((t) => {
          const active = t === btn;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        cards.forEach((card, cIdx) => {
          const active = cIdx === idx;
          card.classList.toggle('is-mob-active', active);
          if (active) card.classList.add('is-revealed');
        });
      });
    });
  });
})();
