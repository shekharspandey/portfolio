/**
 * Shekhar Pandey — Static Portfolio Interactive Script
 * Handles:
 *  1. 3-mode Theme Switcher (System / Light / Dark) with localStorage & OS sync
 *  2. Mobile Navigation Drawer
 *  3. Header scroll state & active section highlighting
 *  4. Subtle Scroll Reveal (respecting prefers-reduced-motion)
 *  5. Contact Form validation, duplicate-submit prevention, & FormSubmit AJAX
 */

(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'portfolio-theme';
  const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/pandeyshekhar47@gmail.com';

  /* ========================================================================
     1. Theme Management (System / Light / Dark)
     ======================================================================== */
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getStoredTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        return saved;
      }
    } catch (_) {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
    return 'system';
  }

  function resolveTheme(mode) {
    if (mode === 'system') {
      return mediaQuery.matches ? 'dark' : 'light';
    }
    return mode;
  }

  function applyTheme(mode, persist) {
    const resolved = resolveTheme(mode);
    const root = document.documentElement;

    if (resolved === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.themeMode = mode;
    root.style.colorScheme = resolved;

    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, mode);
      } catch (_) {
        // Ignore storage errors
      }
    }

    // Sync all theme buttons (desktop + mobile)
    const buttons = document.querySelectorAll('[data-theme-choice]');
    buttons.forEach((btn) => {
      const isSelected = btn.getAttribute('data-theme-choice') === mode;
      btn.setAttribute('aria-pressed', String(isSelected));
    });
  }

  function initTheme() {
    const initialMode = getStoredTheme();
    applyTheme(initialMode, false);

    // Enable smooth color transitions after first paint
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.classList.add('theme-transition');
      });
    });

    // Listen for OS theme changes when in 'system' mode
    const handleOsThemeChange = () => {
      if (getStoredTheme() === 'system') {
        applyTheme('system', false);
      }
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleOsThemeChange);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(handleOsThemeChange);
    }

    // Bind theme switcher buttons
    document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const choice = btn.getAttribute('data-theme-choice');
        if (choice) {
          applyTheme(choice, true);
        }
      });
    });
  }

  /* ========================================================================
     2. Mobile Navigation Drawer
     ======================================================================== */
  function initMobileNav() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const iconOpen = document.getElementById('menu-icon-open');
    const iconClose = document.getElementById('menu-icon-close');

    if (!toggleBtn || !mobileMenu) return;

    function setMenuOpen(isOpen) {
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.classList.toggle('hidden', !isOpen);
      if (iconOpen && iconClose) {
        iconOpen.classList.toggle('hidden', isOpen);
        iconClose.classList.toggle('hidden', !isOpen);
      }
    }

    toggleBtn.addEventListener('click', () => {
      const currentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    // Close mobile menu when a nav link is clicked
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        toggleBtn.focus();
      }
    });

    // Close on resize to desktop breakpoint
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768) {
        setMenuOpen(false);
      }
    });
  }

  /* ========================================================================
     3. Header Scroll State & Active Section Highlighting
     ======================================================================== */
  function initScrollSpy() {
    const header = document.getElementById('site-header');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    const sections = Array.from(document.querySelectorAll('main section[id]'));

    function updateHeaderOnScroll() {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }

    window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
    updateHeaderOnScroll();

    if ('IntersectionObserver' in window && sections.length > 0) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute('id');
              navLinks.forEach((link) => {
                const isMatch = link.getAttribute('href') === `#${id}`;
                link.classList.toggle('is-active', isMatch);
              });
            }
          });
        },
        {
          rootMargin: '-30% 0px -60% 0px',
          threshold: 0,
        }
      );

      sections.forEach((section) => observer.observe(section));
    }
  }

  /* ========================================================================
     4. Subtle Scroll Reveal
     ======================================================================== */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length === 0) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     5. Contact Form Validation & Real Submission (FormSubmit)
     ======================================================================== */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const submitBtn = document.getElementById('contact-submit-btn');
    const submitLabel = document.getElementById('contact-submit-label');
    const submitSpinner = document.getElementById('contact-submit-spinner');
    const statusBox = document.getElementById('contact-status');

    const fields = {
      name: document.getElementById('contact-name'),
      email: document.getElementById('contact-email'),
      subject: document.getElementById('contact-subject'),
      message: document.getElementById('contact-message'),
      honeypot: document.getElementById('contact-honey'),
    };

    let isSubmitting = false;

    function setFieldError(fieldName, message) {
      const input = fields[fieldName];
      const errorEl = document.getElementById(`error-${fieldName}`);
      if (!input || !errorEl) return;

      if (message) {
        errorEl.textContent = message;
        errorEl.classList.remove('hidden');
        input.setAttribute('aria-invalid', 'true');
        input.classList.add('border-red-500', 'dark:border-red-400');
      } else {
        errorEl.textContent = '';
        errorEl.classList.add('hidden');
        input.removeAttribute('aria-invalid');
        input.classList.remove('border-red-500', 'dark:border-red-400');
      }
    }

    function clearStatus() {
      if (!statusBox) return;
      statusBox.className = 'hidden rounded-2xl p-4 text-sm leading-relaxed border';
      statusBox.innerHTML = '';
    }

    function showStatus(type, title, bodyHtml) {
      if (!statusBox) return;
      const styles =
        type === 'success'
          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800/60'
          : 'bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200 border-red-200 dark:border-red-800/60';

      statusBox.className = `rounded-2xl p-4 text-sm leading-relaxed border ${styles}`;
      statusBox.innerHTML = `<p class="font-semibold mb-1">${title}</p><p>${bodyHtml}</p>`;
      statusBox.classList.remove('hidden');
    }

    function validateForm() {
      let valid = true;
      const nameVal = fields.name ? fields.name.value.trim() : '';
      const emailVal = fields.email ? fields.email.value.trim() : '';
      const subjectVal = fields.subject ? fields.subject.value.trim() : '';
      const messageVal = fields.message ? fields.message.value.trim() : '';

      if (nameVal.length < 2) {
        setFieldError('name', 'Please enter your name (at least 2 characters).');
        valid = false;
      } else {
        setFieldError('name', '');
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailVal)) {
        setFieldError('email', 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError('email', '');
      }

      if (subjectVal.length > 150) {
        setFieldError('subject', 'Subject must be 150 characters or fewer.');
        valid = false;
      } else {
        setFieldError('subject', '');
      }

      if (messageVal.length < 10) {
        setFieldError('message', 'Please write a message of at least 10 characters.');
        valid = false;
      } else {
        setFieldError('message', '');
      }

      return valid;
    }

    function setLoadingState(loading) {
      isSubmitting = loading;
      if (submitBtn) {
        submitBtn.disabled = loading;
        submitBtn.setAttribute('aria-busy', String(loading));
      }
      if (submitLabel) {
        submitLabel.textContent = loading ? 'Sending...' : 'Send Message';
      }
      if (submitSpinner) {
        submitSpinner.classList.toggle('hidden', !loading);
      }
    }

    // Clear individual field errors on input
    ['name', 'email', 'subject', 'message'].forEach((key) => {
      if (fields[key]) {
        fields[key].addEventListener('input', () => {
          setFieldError(key, '');
        });
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      clearStatus();

      // Honeypot check: silently ignore bots
      if (fields.honeypot && fields.honeypot.value.trim() !== '') {
        return;
      }

      if (!validateForm()) {
        return;
      }

      setLoadingState(true);

      const payload = {
        name: fields.name.value.trim(),
        email: fields.email.value.trim(),
        _subject: fields.subject && fields.subject.value.trim()
          ? `Portfolio Inquiry: ${fields.subject.value.trim()}`
          : `New Portfolio Inquiry from ${fields.name.value.trim()}`,
        subject: fields.subject ? fields.subject.value.trim() : '',
        message: fields.message.value.trim(),
        _template: 'table',
        _captcha: 'false',
      };

      try {
        const response = await fetch(FORMSUBMIT_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok && (data.success === 'true' || data.success === true)) {
          showStatus(
            'success',
            'Message sent successfully.',
            'Thank you for reaching out. I will get back to you shortly.'
          );
          form.reset();
        } else {
          const serverMsg =
            data.message ||
            'The form service could not complete the request right now.';
          showStatus(
            'error',
            'Unable to send message.',
            `${serverMsg} You can also email me directly at <a href="mailto:pandeyshekhar47@gmail.com" class="underline font-medium">pandeyshekhar47@gmail.com</a>.`
          );
        }
      } catch (_) {
        showStatus(
          'error',
          'Network error.',
          'Could not reach the form service. Please check your connection or email me directly at <a href="mailto:pandeyshekhar47@gmail.com" class="underline font-medium">pandeyshekhar47@gmail.com</a>.'
        );
      } finally {
        setLoadingState(false);
      }
    });
  }

  /* ========================================================================
     6. Project Previews (Lazy Iframe Mini-Previews & Mobile App Icons)
     ======================================================================== */
  function initProjectPreviews() {
    // 6a. Lazy-load website mini-preview iframes via IntersectionObserver
    const lazyIframes = document.querySelectorAll('iframe[data-lazy-iframe]');

    function loadMiniIframe(iframe) {
      const targetSrc = iframe.getAttribute('data-src');
      if (!targetSrc || iframe.dataset.loadedStarted === 'true') return;
      iframe.dataset.loadedStarted = 'true';

      const container = iframe.closest('.preview-frame-wrap');
      const skeleton = container ? container.querySelector('[data-preview-skeleton]') : null;
      const fallback = container ? container.querySelector('[data-preview-fallback]') : null;

      function showIframeFallback() {
        iframe.classList.add('hidden');
        if (skeleton) skeleton.classList.add('hidden');
        if (fallback) fallback.classList.remove('hidden');
      }

      iframe.addEventListener('load', () => {
        iframe.classList.add('is-loaded');
        if (skeleton) skeleton.classList.add('hidden');
      });

      iframe.addEventListener('error', showIframeFallback);
      iframe.src = targetSrc;
    }

    if (lazyIframes.length > 0) {
      if ('IntersectionObserver' in window) {
        const iframeObserver = new IntersectionObserver(
          (entries, obs) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                loadMiniIframe(entry.target);
                obs.unobserve(entry.target);
              }
            });
          },
          { rootMargin: '220px 0px', threshold: 0.01 }
        );
        lazyIframes.forEach((iframe) => iframeObserver.observe(iframe));
      } else {
        lazyIframes.forEach(loadMiniIframe);
      }
    }

    // 6b. Mobile app icons (caching, loading skeleton & fallbacks)
    const CACHE_KEY = 'portfolio-preview-cache-v2';
    const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

    try {
      localStorage.removeItem('portfolio-preview-cache-v1');
    } catch (_) {}

    function readCache() {
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return {};
        const now = Date.now();
        Object.keys(parsed).forEach((k) => {
          if (!parsed[k] || now - parsed[k].ts > CACHE_TTL_MS) {
            delete parsed[k];
          }
        });
        return parsed;
      } catch (_) {
        return {};
      }
    }

    function writeCache(cache) {
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
      } catch (_) {
        // Ignore storage quota or private mode errors
      }
    }

    const cache = readCache();
    const previewImages = document.querySelectorAll('img[data-project-preview]');

    previewImages.forEach((img) => {
      const key = img.getAttribute('data-project-key');
      const container = img.closest('.preview-frame-wrap, [data-app-icon-wrap]');
      const skeleton = container ? container.querySelector('[data-preview-skeleton]') : null;
      const fallback = container ? container.querySelector('[data-preview-fallback]') : null;

      function markLoaded() {
        img.classList.add('is-loaded');
        if (skeleton) skeleton.classList.add('hidden');
        if (key && img.currentSrc) {
          cache[key] = { src: img.currentSrc || img.src, ts: Date.now() };
          writeCache(cache);
        }
      }

      function showFallback() {
        img.classList.add('hidden');
        if (skeleton) skeleton.classList.add('hidden');
        if (fallback) fallback.classList.remove('hidden');
        if (key) {
          cache[key] = { src: 'fallback', ts: Date.now() };
          writeCache(cache);
        }
      }

      // Apply cached URL or fallback if present
      if (key && cache[key]) {
        if (cache[key].src === 'fallback') {
          showFallback();
          return;
        }
        if (cache[key].src && img.getAttribute('src') !== cache[key].src) {
          img.setAttribute('src', cache[key].src);
        }
      }

      // Already loaded from browser cache
      if (img.complete) {
        if (img.naturalWidth > 0) {
          markLoaded();
        } else {
          const fallbackSrc = img.getAttribute('data-fallback-src');
          if (fallbackSrc && !img.dataset.triedFallback) {
            img.dataset.triedFallback = 'true';
            img.src = fallbackSrc;
          } else {
            showFallback();
          }
        }
      }

      img.addEventListener('load', () => {
        if (img.naturalWidth > 0) {
          markLoaded();
        }
      });

      img.addEventListener('error', () => {
        const fallbackSrc = img.getAttribute('data-fallback-src');
        if (fallbackSrc && !img.dataset.triedFallback) {
          img.dataset.triedFallback = 'true';
          img.src = fallbackSrc;
        } else {
          showFallback();
        }
      });
    });
  }

  /* ========================================================================
     7. Footer Year
     ======================================================================== */
  function initFooterYear() {
    const yearEl = document.getElementById('footer-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ========================================================================
     Initialize Everything
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileNav();
    initScrollSpy();
    initScrollReveal();
    initContactForm();
    initProjectPreviews();
    initFooterYear();
  });
})();
