// NEXORA HQ — main interactions
document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }));
  }

  const grid = document.getElementById('product-grid');
  if (grid) {
    fetch('products.json')
      .then(r => { if (!r.ok) throw new Error('Failed to load products'); return r.json(); })
      .then(products => {
        if (!Array.isArray(products) || !products.length) return;
        grid.innerHTML = products.map(p => `
          <article class="product-card">
            <div class="category">${escapeHtml(p.category || 'Product')}</div>
            <h3>${escapeHtml(p.name || 'Untitled')}</h3>
            <p>${escapeHtml(p.description || '')}</p>
            ${p.status ? `<p class="note">${escapeHtml(p.status)}</p>` : ''}
            ${p.url ? `<a class="btn btn-primary" href="${escapeHtml(p.url)}">Open tool</a>` : ''}
          </article>
        `).join('');
        document.querySelectorAll('.product-card').forEach(el => observer.observe(el));
      })
      .catch(() => {});
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('fade-in'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.card, .about-grid > *').forEach(el => observer.observe(el));
});

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
