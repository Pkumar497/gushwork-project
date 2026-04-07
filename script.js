/**
 * script.js — Mangalam HDPE Pipes
 *
 * Features implemented:
 *  1. Sticky bar: appears after scrolling past hero section
 *  2. Nav: scrolled state + hamburger mobile menu
 *  3. Product gallery: thumbnail switching + arrow navigation
 *  4. Gallery image zoom: lens + magnified result box on hover
 *  5. Applications carousel: scrollable with prev/next + zoom-on-hover
 *  6. Manufacturing process: tab switcher with step content
 *  7. Testimonials: scrolling display
 *  8. FAQ accordion
 *  9. Contact form validation
 * 10. Scroll-reveal animations (IntersectionObserver)
 */

'use strict';

/* ── Helpers ─────────────────────────────────────────────── */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

document.addEventListener('DOMContentLoaded', () => {
  initStickyBar();
  initNavBar();
  initHamburger();
  initGallery();
  initGalleryZoom();
  initAppCarousel();
  initAppZoom();
  initProcessTabs();
  initTestimonials();
  initFAQ();
  initContactForm();
  initScrollReveal();
});

/* ══════════════════════════════════════════════════════════
   1. STICKY BAR
   Appears when the user scrolls past the hero section.
   Also shifts the main nav downward when visible.
══════════════════════════════════════════════════════════ */
function initStickyBar() {
  const bar    = $('#stickyBar');
  const hero   = $('#hero');
  if (!bar || !hero) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const heroBottom = hero.getBoundingClientRect().bottom;
        const isVisible  = heroBottom < 0;
        bar.classList.toggle('is-visible', isVisible);
        bar.setAttribute('aria-hidden', String(!isVisible));
        document.body.classList.toggle('sticky-visible', isVisible);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ══════════════════════════════════════════════════════════
   2. NAVBAR SCROLL STATE
══════════════════════════════════════════════════════════ */
function initNavBar() {
  const nav = $('#topNav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });
}

/* ══════════════════════════════════════════════════════════
   3. HAMBURGER MENU (mobile)
══════════════════════════════════════════════════════════ */
function initHamburger() {
  const btn     = $('#hamburger');
  const mobileNav = $('#mobileNav');
  if (!btn || !mobileNav) return;

  let open = false;
  btn.addEventListener('click', () => {
    open = !open;
    btn.classList.toggle('is-open', open);
    mobileNav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close when a link is clicked
  $$('a', mobileNav).forEach(a => {
    a.addEventListener('click', () => {
      open = false;
      btn.classList.remove('is-open');
      mobileNav.classList.remove('is-open');
      document.body.style.overflow = '';
    });
  });
}

/* ══════════════════════════════════════════════════════════
   4. PRODUCT GALLERY
   Thumbnail click + arrow navigation change the main image.
══════════════════════════════════════════════════════════ */
function initGallery() {
  const mainImg  = $('#mainImg');
  const thumbs   = $$('.thumb');
  const prevBtn  = $('#galPrev');
  const nextBtn  = $('#galNext');
  if (!mainImg || !thumbs.length) return;

  let current = 0;

  function goTo(idx) {
    // Bounds check
    idx = Math.max(0, Math.min(idx, thumbs.length - 1));
    current = idx;

    // Update active thumbnail style
    thumbs.forEach((t, i) => t.classList.toggle('is-active', i === idx));

    // Swap main image (fade transition)
    const src  = thumbs[idx].dataset.src;
    const zoom = thumbs[idx].dataset.zoom;
    mainImg.style.opacity = '0';
    setTimeout(() => {
      mainImg.src = src;
      mainImg.onload = () => { mainImg.style.opacity = '1'; };
      // Preload zoom src
      if (zoom) {
        const pre = new Image();
        pre.src = zoom;
        mainImg.dataset.zoom = zoom;
      }
    }, 150);

    // Update arrow disabled state
    if (prevBtn) prevBtn.disabled = (idx === 0);
    if (nextBtn) nextBtn.disabled = (idx === thumbs.length - 1);
  }

  // Apply fade-transition style inline
  mainImg.style.transition = 'opacity .15s ease';

  thumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => goTo(i));
  });

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));

  // Init
  goTo(0);
}

/* ══════════════════════════════════════════════════════════
   5. GALLERY IMAGE ZOOM
   Lens follows the cursor inside the main image;
   a magnified result box appears beside the image.
══════════════════════════════════════════════════════════ */
function initGalleryZoom() {
  const viewport  = $('#galViewport');
  const mainImg   = $('#mainImg');
  const lens      = $('#zoomLens');
  const result    = $('#zoomResult');
  if (!viewport || !mainImg || !lens || !result) return;

  const ZOOM = 2.5; // magnification factor
  const LENS_W = 100;
  const LENS_H = 80;

  /* Show on enter */
  viewport.addEventListener('mouseenter', () => {
    lens.style.display   = 'block';
    result.style.display = 'block';
    // Set result size
    result.style.width  = `${LENS_W * ZOOM}px`;
    result.style.height = `${LENS_H * ZOOM}px`;
  });

  /* Hide on leave */
  viewport.addEventListener('mouseleave', () => {
    lens.style.display   = 'none';
    result.style.display = 'none';
  });

  /* Move lens and update result background position */
  viewport.addEventListener('mousemove', (e) => {
    const rect = viewport.getBoundingClientRect();
    let x = e.clientX - rect.left - LENS_W / 2;
    let y = e.clientY - rect.top  - LENS_H / 2;

    // Clamp lens within image bounds
    x = Math.max(0, Math.min(x, rect.width  - LENS_W));
    y = Math.max(0, Math.min(y, rect.height - LENS_H));

    lens.style.left   = `${x}px`;
    lens.style.top    = `${y}px`;
    lens.style.width  = `${LENS_W}px`;
    lens.style.height = `${LENS_H}px`;

    // Use the hi-res zoom URL if available, else same src
    const zoomSrc = mainImg.dataset.zoom || mainImg.src;

    // Background size = image natural size * ZOOM ratio
    const bgW = rect.width  * ZOOM;
    const bgH = rect.height * ZOOM;

    result.style.backgroundImage    = `url('${zoomSrc}')`;
    result.style.backgroundSize     = `${bgW}px ${bgH}px`;
    result.style.backgroundPosition = `-${x * ZOOM}px -${y * ZOOM}px`;
    result.style.backgroundRepeat   = 'no-repeat';
  });
}

/* ══════════════════════════════════════════════════════════
   6. APPLICATIONS CAROUSEL
   Prev/Next arrow navigation with drag support.
══════════════════════════════════════════════════════════ */
function initAppCarousel() {
  const track   = $('#appTrack');
  const prevBtn = $('#appPrev');
  const nextBtn = $('#appNext');
  if (!track) return;

  const cards = $$('.app-card', track);
  let current = 0;

  function getVisible() {
    const w = window.innerWidth;
    if (w <= 600) return 1;
    if (w <= 768) return 2;
    return 4;
  }

  function render() {
    const visible = getVisible();
    const maxIdx  = cards.length - visible;
    current = Math.max(0, Math.min(current, maxIdx));

    const card  = cards[0];
    const gap   = parseInt(getComputedStyle(track).gap) || 16;
    const cardW = card.getBoundingClientRect().width;

    track.style.transform  = `translateX(-${current * (cardW + gap)}px)`;
    track.style.transition = 'transform .45s cubic-bezier(.25,.46,.45,.94)';

    if (prevBtn) prevBtn.disabled = current === 0;
    if (nextBtn) nextBtn.disabled = current >= maxIdx;
  }

  prevBtn?.addEventListener('click', () => { current--; render(); });
  nextBtn?.addEventListener('click', () => { current++; render(); });

  // Touch drag
  let startX = 0, dragging = false;
  track.addEventListener('pointerdown', e => {
    startX = e.clientX; dragging = true;
    track.style.transition = 'none';
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', e => {
    if (!dragging) return;
    const diff  = e.clientX - startX;
    const card  = cards[0];
    const gap   = parseInt(getComputedStyle(track).gap) || 16;
    const cardW = card.getBoundingClientRect().width;
    const base  = current * (cardW + gap);
    track.style.transform = `translateX(${-base + diff}px)`;
  });
  track.addEventListener('pointerup', e => {
    if (!dragging) return;
    dragging = false;
    const diff = e.clientX - startX;
    if (diff < -60) current++;
    else if (diff > 60) current--;
    render();
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(render, 150);
  });

  render();
}

/* ══════════════════════════════════════════════════════════
   7. APPLICATION CARD ZOOM ON HOVER
   Same magnifying-glass effect for the applications carousel.
══════════════════════════════════════════════════════════ */
function initAppZoom() {
  $$('.app-card__img-wrap').forEach(wrap => {
    const overlay = $('.app-zoom-overlay', wrap);
    const zoomBg  = $('.app-zoom-bg', overlay);
    const lens    = $('.app-zoom-lens', overlay);
    if (!overlay || !zoomBg || !lens) return;

    wrap.addEventListener('mouseenter', () => {
      overlay.style.opacity = '1';
    });
    wrap.addEventListener('mouseleave', () => {
      overlay.style.opacity = '0';
    });
    wrap.addEventListener('mousemove', (e) => {
      const rect = wrap.getBoundingClientRect();
      const rx = (e.clientX - rect.left) / rect.width;
      const ry = (e.clientY - rect.top)  / rect.height;

      // Lens position
      lens.style.left = `${rx * 100}%`;
      lens.style.top  = `${ry * 100}%`;

      // Pan zoomed background
      zoomBg.style.transformOrigin = `${rx * 100}% ${ry * 100}%`;
    });
  });
}

/* ══════════════════════════════════════════════════════════
   8. MANUFACTURING PROCESS TABS
   Click a tab to switch step content.
══════════════════════════════════════════════════════════ */
const PROCESS_STEPS = [
  {
    title: 'High-Grade Raw Material Selection',
    desc:  'Vacuum sizing tanks ensure precise outer diameter while internal pressure maintains perfect roundness and wall thickness uniformity.',
    bullets: ['PE100 grade material', 'Optimal molecular weight distribution'],
    img: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=600&q=80',
  },
  {
    title: 'Precision Extrusion',
    desc:  'High-performance extruders melt and homogenize PE100 compound at controlled temperatures for consistent melt flow.',
    bullets: ['Controlled melt temperature', 'Uniform wall thickness'],
    img: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=600&q=80',
  },
  {
    title: 'Controlled Cooling',
    desc:  'Water cooling tanks solidify the pipe structure while maintaining precise dimensions and internal stress profiles.',
    bullets: ['Water bath cooling', 'Controlled cooling rate'],
    img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
  },
  {
    title: 'Accurate Sizing',
    desc:  'Vacuum sizing ensures final outer diameter precision within tight manufacturing tolerances for every pipe.',
    bullets: ['Vacuum calibration', 'Dimensional accuracy ±0.1mm'],
    img: 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=600&q=80',
  },
  {
    title: 'Rigorous Quality Control',
    desc:  'Each batch undergoes physical, chemical, and dimensional testing per IS 5984 and ISO 4427 standards.',
    bullets: ['Hydrostatic pressure testing', 'Wall thickness verification'],
    img: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=600&q=80',
  },
  {
    title: 'Permanent Marking',
    desc:  'Inkjet printing applies permanent identification marks including size, pressure rating, batch, and certification data.',
    bullets: ['Inkjet or embossed marking', 'BIS certification mark included'],
    img: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=600&q=80',
  },
  {
    title: 'Precision Cutting',
    desc:  'Automatic cutting systems deliver consistent pipe lengths to ±5 mm tolerance for easy handling and installation.',
    bullets: ['Auto-cut system', 'Clean square cuts every time'],
    img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80',
  },
  {
    title: 'Secure Packaging',
    desc:  'Pipes are bundled, PE-wrapped, and palletized for safe transport to any job site worldwide.',
    bullets: ['PE-wrapped bundles', 'Export-ready pallets'],
    img: 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=600&q=80',
  },
];

function initProcessTabs() {
  const tabsEl = $('#processTabs');
  const bodyEl = $('#processBody');
  if (!tabsEl || !bodyEl) return;

  let activeStep = 0;

  function renderStep(idx) {
    const s = PROCESS_STEPS[idx];
    bodyEl.innerHTML = `
      <div class="proc-step active">
        <div class="proc-step__text">
          <h3>${s.title}</h3>
          <p>${s.desc}</p>
          <ul class="proc-bullet">
            ${s.bullets.map(b => `<li><span class="dot-blue"></span>${b}</li>`).join('')}
          </ul>
        </div>
        <div class="proc-step__img-wrap">
          <button class="proc-img-arrow proc-img-arrow--prev" data-dir="-1">&#8592;</button>
          <img src="${s.img}" alt="${s.title}" class="proc-step__img" />
          <button class="proc-img-arrow proc-img-arrow--next" data-dir="1">&#8594;</button>
        </div>
      </div>`;

    // Inner image prev/next arrows navigate process steps
    $$('.proc-img-arrow', bodyEl).forEach(btn => {
      btn.addEventListener('click', () => {
        const dir = parseInt(btn.dataset.dir);
        goToStep(activeStep + dir);
      });
    });
  }

  function goToStep(idx) {
    idx = Math.max(0, Math.min(idx, PROCESS_STEPS.length - 1));
    activeStep = idx;

    $$('.proc-tab', tabsEl).forEach((t, i) => t.classList.toggle('active', i === idx));
    renderStep(idx);
  }

  $$('.proc-tab', tabsEl).forEach((tab, i) => {
    tab.addEventListener('click', () => goToStep(i));
  });

  renderStep(0);
}

/* ══════════════════════════════════════════════════════════
   9. TESTIMONIALS (simple horizontal scroll)
══════════════════════════════════════════════════════════ */
function initTestimonials() {
  // Testimonials are currently displayed as a flex row.
  // No pagination needed for this design (shows 3 at a time).
  // On mobile it becomes single-column via CSS.
}

/* ══════════════════════════════════════════════════════════
  10. FAQ ACCORDION
══════════════════════════════════════════════════════════ */
function initFAQ() {
  $$('.faq-item').forEach(item => {
    const btn = $('.faq-q', item);
    btn?.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all
      $$('.faq-item').forEach(i => {
        i.classList.remove('open');
        const ch = $('.faq-chevron', i);
        if (ch) ch.textContent = '▾';
      });
      // Open this one if it was closed
      if (!isOpen) {
        item.classList.add('open');
        const ch = $('.faq-chevron', item);
        if (ch) ch.textContent = '▲';
      }
    });
  });
}

/* ══════════════════════════════════════════════════════════
  11. CONTACT FORM VALIDATION
══════════════════════════════════════════════════════════ */
function initContactForm() {
  const form = $('#contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    $$('[required]', form).forEach(field => {
      const val = field.value.trim();
      if (!val) {
        valid = false;
        field.style.borderColor = '#ef4444';
      } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        valid = false;
        field.style.borderColor = '#ef4444';
      } else {
        field.style.borderColor = '';
      }
    });

    if (valid) {
      const btn = $('button[type=submit]', form);
      btn.textContent = '✓ Quote Requested!';
      btn.style.background = '#16a34a';
      setTimeout(() => {
        btn.textContent = 'Request Custom Quote';
        btn.style.background = '';
        form.reset();
      }, 3000);
    }
  });

  // Remove red border on input
  $$('[required]', form).forEach(field => {
    field.addEventListener('input', () => { field.style.borderColor = ''; });
  });
}

/* ══════════════════════════════════════════════════════════
  12. SCROLL REVEAL
  Observes elements with class .reveal and adds .visible
  when they enter the viewport.
══════════════════════════════════════════════════════════ */
function initScrollReveal() {
  const targets = $$('.reveal');
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  targets.forEach(el => observer.observe(el));
}
