/* ============================================================
   BOARDBUDDY — SHARED JAVASCRIPT
   ============================================================ */

// ---- CONFIG: EDIT THESE ----
const CONFIG = {
  productName:    "MindVsYou",          // ← Change your product name here
  tagline:        "We make quality education personalised",
  appLink:        "https://pyq.mindvsyou.io",  // ← Your web app
  contactEmail:   "hello@mindvsyou.io",
  contactPhone:   "+91 84489 70354",
  LinkedinLink:    "https://www.linkedin.com/company/mindvsyou-ai",
  instagramLink:  "https://instagram.com/mindvsyou",
  year:           new Date().getFullYear(),
};

// ---- NAV / FOOTER ----
// Markup is written directly into each page's HTML so crawlers that don't run
// JavaScript still see every internal link. Keep the nav/footer identical across pages.
function initNav() {
  const btn = document.getElementById('hamburger');
  if (!btn) return;
  btn.addEventListener('click', () => {
    document.getElementById('navLinks').classList.toggle('open');
  });
}

function initFooterYear() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = CONFIG.year;
}

// ---- FAQ ACCORDION ----
function initFAQ() {
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const ans = btn.nextElementSibling;
      const isOpen = btn.classList.contains('open');
      document.querySelectorAll('.faq-q').forEach(b => { b.classList.remove('open'); b.nextElementSibling.classList.remove('open'); });
      if (!isOpen) { btn.classList.add('open'); ans.classList.add('open'); }
    });
  });
}

// ---- SCROLL NUDGE ----
function initScrollNudge() {
  const nudge = document.getElementById('scrollNudge');
  const DISMISS_KEY = 'mvy_scroll_nudge_dismissed';
  if (sessionStorage.getItem(DISMISS_KEY)) { nudge.remove(); return; }

  function dismiss() {
    nudge.classList.remove('show');
    sessionStorage.setItem(DISMISS_KEY, '1');
  }
  document.getElementById('scrollNudgeClose').addEventListener('click', dismiss);
  nudge.querySelector('.btn').addEventListener('click', dismiss);

  function onScroll() {
    const scrolledPast = window.scrollY + window.innerHeight;
    if (scrolledPast > document.documentElement.scrollHeight * 0.4) {
      nudge.classList.add('show');
      window.removeEventListener('scroll', onScroll);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
}

// ---- CTA CONVERSION TRACKING ----
// Sends a GA4 "cta_click" event for every link into the web app. Mark
// cta_click as a key event in GA4 (Admin → Events) to count it as a conversion.
// GA4 sends events with sendBeacon, so the hit survives the page navigating away.
function ctaLocation(link) {
  if (link.closest('nav')) return 'nav';
  if (link.closest('footer')) return 'footer';
  if (link.closest('#scrollNudge')) return 'scroll_nudge';
  const section = link.closest('section');
  if (section) return section.id || section.classList[0] || 'section';
  return 'body';
}

function initCtaTracking() {
  document.addEventListener('click', e => {
    const buy = e.target.closest('a[data-buy-pdf]');
    if (buy && typeof gtag === 'function') {
      gtag('event', 'buy_pdf_click', { pdf_chapter: buy.dataset.buyPdf });
      const price = Number(buy.dataset.price) || 0;
      gtag('event', 'begin_checkout', {
        currency: 'INR',
        value: price,
        items: [{
          item_id: buy.dataset.buyPdf.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          item_name: buy.dataset.buyPdf + ' PDF',
          item_category: 'PDF',
          price: price,
          quantity: 1,
        }],
      });
      return;
    }
    const free = e.target.closest('a[data-free-pdf]');
    if (free && typeof gtag === 'function') {
      gtag('event', 'free_pdf_click', { pdf_chapter: free.dataset.freePdf });
      return;
    }
    // WhatsApp practice bot. No link_url, to keep phone numbers out of our event parameters.
    const wa = e.target.closest('a[data-whatsapp]');
    if (wa && typeof gtag === 'function') {
      gtag('event', 'cta_click', {
        cta_text: wa.textContent.replace(/\s+/g, ' ').trim(),
        cta_location: 'whatsapp_' + wa.dataset.whatsapp,
      });
      return;
    }
    const link = e.target.closest('a[href^="' + CONFIG.appLink + '"]');
    if (!link || typeof gtag !== 'function') return;
    gtag('event', 'cta_click', {
      cta_text: link.textContent.replace(/\s+/g, ' ').trim(),
      cta_location: ctaLocation(link),
      link_url: link.href,
    });
  });
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initCtaTracking();
  initFooterYear();
  if (document.querySelector('.faq-list')) initFAQ();
  if (document.getElementById('scrollNudge')) initScrollNudge();
});
