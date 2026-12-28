// NEXORA HQ — accessible navigation and product catalog
document.addEventListener('DOMContentLoaded', () => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('primary-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation');
    }));
  }

  // Premium entrance motion, enabled only when the user has not requested reduced motion.
  const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motionOK && 'IntersectionObserver' in window) {
    document.body.classList.add('reveal-ready');
    const revealTargets = document.querySelectorAll(
      '.section-heading, .product-card, .principle, .about-panel, .contact-inner, .feedback-panel, .hero-copy, .hero-art'
    );
    revealTargets.forEach((element, index) => {
      element.classList.add('reveal-on-scroll');
      if (element.matches('.product-card')) element.classList.add('reveal-delay-' + ((index % 3) + 1));
    });
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealTargets.forEach(element => revealObserver.observe(element));
    // The catalog is rendered asynchronously; observe cards when they arrive.
    const catalog = document.getElementById('product-grid');
    if (catalog) {
      const catalogObserver = new MutationObserver(() => {
        catalog.querySelectorAll('.product-card:not(.reveal-on-scroll)').forEach((card, index) => {
          card.classList.add('reveal-on-scroll', 'reveal-delay-' + ((index % 3) + 1));
          revealObserver.observe(card);
        });
      });
      catalogObserver.observe(catalog, { childList: true });
    }
  }

  // Subtle pointer-responsive light on product cards; disabled on touch devices.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.addEventListener('pointermove', event => {
      const card = event.target.closest('.product-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--pointer-x', ((event.clientX - rect.left) / rect.width * 100) + '%');
      card.style.setProperty('--pointer-y', ((event.clientY - rect.top) / rect.height * 100) + '%');
    }, { passive: true });
  }

  // Render a reliable built-in catalog immediately; the API may replace it later.
  const FALLBACK_PRODUCTS = [
    {
      name: 'NEXORA QuoteMaker',
      category: 'NEXORA Apps',
      description: 'Browser-based quote and proposal builder in early stage.',
      status: 'early beta',
      url: '/quotemaker/'
    },
    {
      name: 'Invoice Control',
      category: 'NEXORA Apps',
      description: 'Browser-based invoice tracking workspace in early stage.',
      status: 'early beta',
      url: '/invoice-control/'
    },
    {
      name: 'NEXORA Wedding',
      category: 'NEXORA Apps',
      description: 'Browser-based wedding planning tool in early stage.',
      status: 'early beta',
      url: '/wedding/'
    },
    {
      name: 'NEXORA Trading Intelligence',
      category: 'Market Technology',
      description: 'Read-only multi-market research beta with NASDAQ-100, global indices and metals, Binance Spot overview, EMA, RSI and ATR charts, and large order tracking. Informational only.',
      status: 'read-only demo',
      url: '/trading-intelligence/'
    }
  ];

  const renderCatalog = (products, notice = '') => {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    const cards = products.map(product => {
      const url = safeProductUrl(product.url);
      const title = escapeHtml(product.name || 'Digital product');
      const category = escapeHtml(product.category || 'NEXORA');
      const description = escapeHtml(product.description || '');
      const status = escapeHtml(product.status || 'In development');
      return `<article class="product-card">
        <div class="product-icon" aria-hidden="true">✳</div>
        <span class="product-category">${category}</span>
        <h3>${title}</h3>
        <p>${description}</p>
        <div class="product-meta"><span class="product-status">${status}</span>
        ${url ? `<a class="product-link" href="${escapeHtml(url)}">Explore tool ↗</a>` : ''}</div>
      </article>`;
    }).join('');
    const noticeHtml = notice
      ? `<p class="catalog-fallback-note" role="status">${escapeHtml(notice)}</p>`
      : '';
    grid.innerHTML = cards + noticeHtml;
  };

  const normalizeCatalog = payload => {
    if (!Array.isArray(payload) || payload.length === 0) return null;
    const valid = payload.filter(item =>
      item && typeof item === 'object' && (item.name || item.title)
    );
    if (!valid.length) return null;
    return valid.map(item => ({
      name: item.name || item.title || 'Digital product',
      category: item.category || 'NEXORA',
      description: item.description || '',
      status: item.status || 'In development',
      url: item.url || ''
    }));
  };

  const grid = document.getElementById('product-grid');
  if (grid) {
    renderCatalog(FALLBACK_PRODUCTS);

    if (typeof AbortController !== 'undefined' && typeof fetch === 'function') {
      const controller = new AbortController();
      let settled = false;
      const timeoutId = window.setTimeout(() => {
        if (!settled) controller.abort();
      }, 5000);

      fetch('/products.json', {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
        cache: 'no-store'
      })
        .then(async response => {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          const rawText = await response.text();
          let payload;
          try {
            payload = JSON.parse(rawText);
          } catch {
            throw new Error('Invalid catalog JSON');
          }
          const normalized = normalizeCatalog(payload);
          if (!normalized) throw new Error('Empty or invalid catalog');
          return normalized;
        })
        .then(products => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timeoutId);
          renderCatalog(products);
        })
        .catch(error => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timeoutId);
          const notice = error && error.name === 'AbortError'
            ? 'Catalog request timed out after 5s; using built-in fallback catalog.'
            : 'Catalog feed unavailable; using built-in fallback catalog.';
          renderCatalog(FALLBACK_PRODUCTS, notice);
        });
    } else {
      renderCatalog(FALLBACK_PRODUCTS, 'Showing built-in fallback catalog.');
    }
  }

  // Contact form submission is intentionally not registered here.
  // website/index.html already owns the single /api/contact submit handler.
});

function safeProductUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '';
  if (/[\\\u0000-\u001f\u007f]/.test(trimmed)) return '';
  try {
    const url = new URL(trimmed, window.location.origin);
    if (url.origin !== window.location.origin || !['http:', 'https:'].includes(url.protocol)) return '';
    return url.pathname + url.search + url.hash;
  } catch {
    return '';
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

// Живой фон и премиальные акценты
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still) {
    const style = document.createElement('style');
    style.textContent = `
      h1 span, h1 em { background: linear-gradient(90deg,#29c8ff,#a7f0df,#9b8cff,#29c8ff); background-size: 300% 100%; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; animation: nx-flow 9s linear infinite; }
      .button-primary, .btn-primary { position: relative; overflow: hidden; }
      .button-primary::after, .btn-primary::after { content: ''; position: absolute; inset: 0; background: linear-gradient(110deg,transparent 35%,rgba(255,255,255,.35) 50%,transparent 65%); transform: translateX(-100%); animation: nx-shine 5s ease-in-out infinite; }
      @keyframes nx-flow { to { background-position: 300% 0; } }
      @keyframes nx-shine { 60%,100% { transform: translateX(100%); } }`;
    document.head.append(style);
  }
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5;pointer-events:none;mix-blend-mode:screen';
  document.body.prepend(c);
  const dots = Array.from({ length: 28 }, () => ({ x: Math.random(), y: Math.random(), dx: Math.random() - .5, dy: Math.random() - .5 }));
  let w, h;
  const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
  const draw = time => {
    const s = time / 7000;
    x.clearRect(0, 0, w, h);
    [['76,216,230', 0], ['155,140,255', 2], ['41,120,255', 4]].forEach(([color, k]) => {
      const cx = w * (.5 + .4 * Math.sin(s + k)), cy = h * (.5 + .4 * Math.cos(s * .8 + k * 2)), r = Math.max(w, h) * .55;
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(${color},.14)`); g.addColorStop(1, `rgba(${color},0)`);
      x.fillStyle = g; x.fillRect(0, 0, w, h);
    });
    dots.forEach((d, i) => {
      d.x = (d.x + d.dx * .0006 + 1) % 1; d.y = (d.y + d.dy * .0006 + 1) % 1;
      x.fillStyle = 'rgba(167,240,223,.4)'; x.fillRect(d.x * w, d.y * h, 2, 2);
      dots.slice(i + 1).forEach(e => {
        const l = Math.hypot((d.x - e.x) * w, (d.y - e.y) * h);
        if (l < 110) { x.strokeStyle = `rgba(167,240,223,${.14 * (1 - l / 110)})`; x.beginPath(); x.moveTo(d.x * w, d.y * h); x.lineTo(e.x * w, e.y * h); x.stroke(); }
      });
    });
    if (!still) requestAnimationFrame(draw);
  };
  addEventListener('resize', () => { size(); if (still) draw(0); });
  size(); draw(0);
})();

// Блок заказа на главных страницах (EN/RU)
(() => {
  const next = document.getElementById('approach');
  const contactTarget = document.getElementById('contact') || document.getElementById('feedbackForm');
  if (!next || !contactTarget) return;
  const ru = document.documentElement.lang === 'ru';
  const t = ru
    ? ['НА ЗАКАЗ', 'Сделаю бота или сайт под вашу задачу', 'Опишите, что нужно автоматизировать. Обсудим объём, срок и цену до начала работы.', 'Оставить заявку ↗', 'Примеры работ', '/ru/portfolio/']
    : ['CUSTOM WORK', 'A bot or website built for your task', 'Tell us what you want to automate. We agree on scope, timing and price before any work starts.', 'Send a request ↗', 'See our work', '/portfolio/'];
  const section = document.createElement('section');
  section.className = 'section';
  section.id = 'services';
  section.innerHTML = `<div class="container"><p class="eyebrow">${t[0]}</p><h2>${t[1]}</h2><p class="section-intro">${t[2]}</p><div class="hero-actions"><a class="button button-primary" href="#${contactTarget.id}">${t[3]}</a><a class="text-link" href="${t[5]}">${t[4]}</a></div></div>`;
  next.before(section);
})();

// Главный продукт на главных страницах и единый бренд NEXORA
(() => {
  const before = document.getElementById('products');
  if (!before) return;
  const ru = document.documentElement.lang === 'ru';
  document.querySelectorAll('.brand span:not(.brand-symbol)').forEach(el => { if (/timanov|тиманов/i.test(el.textContent)) el.textContent = 'NEXORA'; });
  document.querySelectorAll('.brand-symbol').forEach(el => { if (/^\s*[TТ]\s*$/.test(el.textContent)) el.textContent = 'N'; });
  const t = ru
    ? ['ГЛАВНЫЙ ПРОДУКТ', 'Смета для клиента за несколько минут', 'QuoteMaker: позиции, цены, налог и скидка. Сохраните в PDF. Данные остаются в вашем браузере.', 'Составить смету бесплатно ↗', '/ru/quotemaker/', '/js/quotemaker-ru.png', 'Экран QuoteMaker с примером сметы']
    : ['FEATURED PRODUCT', 'A client quote in minutes', 'QuoteMaker: line items, prices, tax and discount. Save as PDF. Your data stays in your browser.', 'Create a free quote ↗', '/quotemaker/', '/js/quotemaker-en.png', 'QuoteMaker screen with an example quote'];
  const section = document.createElement('section');
  section.className = 'section';
  section.id = 'featured';
  section.innerHTML = `<div class="container"><p class="eyebrow">${t[0]}</p><h2>${t[1]}</h2><p class="section-intro">${t[2]}</p><div class="hero-actions"><a class="button button-primary" href="${t[4]}">${t[3]}</a></div><a href="${t[4]}"><img src="${t[5]}" alt="${t[6]}" style="display:block;width:100%;max-width:420px;margin:24px auto 0;border-radius:16px;border:1px solid rgba(255,255,255,.15)"></a></div>`;
  before.before(section);
})();
