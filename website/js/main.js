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
    // The English catalog is fetched asynchronously, so observe cards when they arrive.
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

  const grid = document.getElementById('product-grid');
  if (!grid) return;
  fetch('/products.json', { headers: { Accept: 'application/json' } })
    .then(response => {
      if (!response.ok) throw new Error('Catalog unavailable');
      return response.json();
    })
    .then(products => {
      if (!Array.isArray(products) || products.length === 0) {
        grid.innerHTML = '<div class="loading-card">New products are in the works. Please check back soon.</div>';
        return;
      }
      grid.innerHTML = products.map(product => {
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
          ${url ? `<a class="product-link" href="${url}">Explore tool ↗</a>` : ''}</div>
        </article>`;
      }).join('');
    })
    .catch(() => {
      grid.innerHTML = '<div class="loading-card">The catalog is temporarily unavailable. Please try again later.</div>';
    });
});

function safeProductUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin && url.protocol !== 'https:') return '';
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    return url.href;
  } catch {
    return '';
  }
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}
