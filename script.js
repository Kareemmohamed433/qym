(() => {
  'use strict';

  const WHATSAPP_NUMBER = '201022957599';
  const WHATSAPP_MESSAGE = 'مرحبًا، لدي استفسار بخصوص منصة قيّم وأحتاج إلى المساعدة.';
  const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
  const WHATSAPP_RECEIPT_MESSAGE =
    'مرحباً، أرغب في تأكيد اشتراكي في منصة قيّم التعليمية. سأرسل لحضرتكم صورة إيصال التحويل لمراجعة الدفع وتفعيل حسابي.';
  const WHATSAPP_RECEIPT_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_RECEIPT_MESSAGE)}`;

  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const yearEl = document.getElementById('current-year');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Dynamic current year in footer
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Ensure all WhatsApp links share the exact formatted URL & message
  document.querySelectorAll('.js-whatsapp-link').forEach((link) => {
    link.setAttribute('href', WHATSAPP_URL);
  });
  document.querySelectorAll('.js-whatsapp-receipt').forEach((link) => {
    link.setAttribute('href', WHATSAPP_RECEIPT_URL);
  });

  // 2b. Copy payment number to clipboard with fallback & feedback
  const copyLiveEl = document.getElementById('copy-status-live');
  let copyStatusTimer = null;

  function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (_) {
      copied = false;
    }
    document.body.removeChild(textarea);
    return copied;
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        return fallbackCopy(text);
      }
    }
    return fallbackCopy(text);
  }

  document.querySelectorAll('.js-copy-btn').forEach((btn) => {
    const labelEl = btn.querySelector('.copy-label');
    const originalLabel = labelEl ? labelEl.textContent : 'نسخ الرقم';
    let btnTimer = null;

    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;

      const success = await copyText(value);
      if (!success) return;

      btn.classList.add('copied');
      if (labelEl) labelEl.textContent = 'تم النسخ ✓';

      if (copyLiveEl) {
        copyLiveEl.textContent = `تم نسخ رقم التحويل (${value}) بنجاح`;
      }

      if (btnTimer) clearTimeout(btnTimer);
      btnTimer = setTimeout(() => {
        btn.classList.remove('copied');
        if (labelEl) labelEl.textContent = originalLabel;
      }, 2400);

      if (copyStatusTimer) clearTimeout(copyStatusTimer);
      copyStatusTimer = setTimeout(() => {
        if (copyLiveEl) copyLiveEl.textContent = '';
      }, 3200);
    });
  });

  // 3. Mobile navigation toggle
  function setNavOpen(isOpen) {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'إغلاق القائمة' : 'فتح القائمة');
    primaryNav.classList.toggle('open', isOpen);
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isCurrentlyOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setNavOpen(!isCurrentlyOpen);
    });

    document.addEventListener('click', (event) => {
      if (!primaryNav.classList.contains('open')) return;
      const target = event.target;
      if (!primaryNav.contains(target) && !navToggle.contains(target)) {
        setNavOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('open')) {
        setNavOpen(false);
        navToggle.focus();
      }
    });
  }

  // 4. Smooth scrolling for internal anchor links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const targetSection = document.querySelector(href);
      if (!targetSection) return;

      event.preventDefault();
      setNavOpen(false);

      targetSection.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  });

  // 5. Header scroll state
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 24);
  }

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  // 6. Active navigation link state via IntersectionObserver
  const sections = ['hero', 'video', 'features', 'subscription', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', isMatch);
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-35% 0px -50% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // 7. Scroll reveal animations
  const revealElements = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }
})();
