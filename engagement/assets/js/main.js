/**
 * ============================================================================
 * 3-Page Animated Engagement Invitation Controller — Shekhar & Dipika
 * Reads all event details from window.ENGAGEMENT_CONFIG (engagement/config.js)
 * ============================================================================
 */

(function () {
  'use strict';

  const cfg = window.ENGAGEMENT_CONFIG || {};

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && typeof value === 'string') {
      el.textContent = value;
    }
  }

  /* 1. Hydrate Content from Centralized Config */
  function hydrateInvitation() {
    const mangal = cfg.mangalacharan || {};
    const couple = cfg.couple || {};
    const event = cfg.event || {};
    const venue = cfg.venue || {};
    const closing = cfg.closing || {};

    if (event.pageTitle) {
      document.title = event.pageTitle;
    }

    setText('mangal-shloka', mangal.shloka || '');
    setText('couple-kicker', couple.kicker || '');
    setText('couple-groom', couple.groom || 'Shekhar');
    setText('couple-bride', couple.bride || 'Dipika');
    setText('invitation-message', couple.invitationMessage || '');

    setText('event-date', event.dateDisplay || '');
    setText('event-venue', venue.display || '');

    const mapsBtn = document.getElementById('maps-direction-btn');
    if (mapsBtn && venue.googleMapsUrl) {
      mapsBtn.href = venue.googleMapsUrl;
    }

    setText('closing-line', (closing.line || '').replace(/&amp;/g, '&'));
    setText('closing-subline', (closing.subline || '').replace(/&amp;/g, '&'));
  }

  /* 2. Live 4-Unit Countdown (Days, Hours, Minutes, Seconds) & Today State */
  function initCountdown() {
    const event = cfg.event || {};
    const targetTime = event.isoTarget ? new Date(event.isoTarget).getTime() : NaN;
    const endOfDayTime = event.isoEndOfDay
      ? new Date(event.isoEndOfDay).getTime()
      : targetTime + 24 * 60 * 60 * 1000 - 1000;

    const kickerEl = document.getElementById('countdown-kicker');
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minsEl = document.getElementById('cd-mins');
    const secsEl = document.getElementById('cd-secs');
    const gridEl = document.getElementById('countdown-grid');
    const todayBannerEl = document.getElementById('today-banner');
    const todayBadgeEl = document.getElementById('today-badge');
    const todayTitleEl = document.getElementById('today-title');
    const todaySubEl = document.getElementById('today-sub');
    const pastEl = document.getElementById('countdown-done');

    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    function pad(n) {
      return String(Math.max(0, n)).padStart(2, '0');
    }

    let timerId = null;

    function tick() {
      if (Number.isNaN(targetTime)) return;
      const now = Date.now();
      const diff = targetTime - now;

      if (diff <= 0 && now <= endOfDayTime) {
        if (kickerEl) kickerEl.style.display = 'none';
        if (gridEl) gridEl.style.display = 'none';
        if (pastEl) pastEl.style.display = 'none';
        if (todayBannerEl) todayBannerEl.style.display = 'flex';
        if (todayBadgeEl) todayBadgeEl.textContent = event.todayBadge || 'Countdown Completed · 14 December 2026';
        if (todayTitleEl) todayTitleEl.textContent = event.todayTitle || 'Engagement is Today!';
        if (todaySubEl) {
          todaySubEl.textContent =
            event.todaySubtitle || 'We look forward to celebrating this joyous day with you.';
        }
        return;
      }

      if (now > endOfDayTime) {
        if (kickerEl) kickerEl.style.display = 'none';
        if (gridEl) gridEl.style.display = 'none';
        if (todayBannerEl) todayBannerEl.style.display = 'none';
        if (pastEl) {
          pastEl.textContent =
            event.pastMessage || 'Happily Engaged · Thank you for your love and blessings.';
          pastEl.style.display = 'block';
        }
        if (timerId) clearInterval(timerId);
        return;
      }

      daysEl.textContent = pad(Math.floor(diff / (1000 * 60 * 60 * 24)));
      hoursEl.textContent = pad(Math.floor((diff / (1000 * 60 * 60)) % 24));
      minsEl.textContent = pad(Math.floor((diff / (1000 * 60)) % 60));
      secsEl.textContent = pad(Math.floor((diff / 1000) % 60));
    }

    tick();
    timerId = setInterval(tick, 1000);
  }

  /* 3. WhatsApp Share Link */
  function initWhatsAppLinks() {
    const couple = cfg.couple || {};
    const event = cfg.event || {};
    const venue = cfg.venue || {};
    const wa = cfg.whatsapp || {};

    const shareBtn = document.getElementById('share-whatsapp-btn');
    if (shareBtn) {
      const inviteUrl = wa.canonicalUrl || window.location.href;
      const prefix = wa.sharePrefix || 'You are warmly invited to our Engagement Ceremony!';
      const lines = [
        prefix,
        inviteUrl,
        '',
        `Couple: ${couple.groom || 'Shekhar'} & ${couple.bride || 'Dipika'}`,
        `Date: ${event.dateDisplay || ''}`,
        `Venue: ${venue.display || ''}`,
        `Directions: ${venue.googleMapsUrl || ''}`,
      ];
      shareBtn.href = `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
    }
  }

  /* 4. 3-Page Infinite 3D Page-Turn Carousel, Tap-to-Flip & Touch Swipe */
  function initCarousel() {
    const track = document.getElementById('slides-track');
    const slides = Array.from(document.querySelectorAll('.invite-slide'));
    const dots = Array.from(document.querySelectorAll('[data-dot-index]'));
    const prevBtn = document.getElementById('prev-slide-btn');
    const nextBtn = document.getElementById('next-slide-btn');
    const counterEl = document.getElementById('page-counter');

    if (!track || slides.length === 0) return;

    const TOTAL = slides.length;
    const AUTO_INTERVAL_MS = 6500; // Calm auto-advance interval (6.5s per page); tap/click flips immediately
    const IDLE_RESUME_MS = 8000;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let currentIndex = 0;
    let autoTimer = null;
    let idleTimer = null;

    function goToSlide(targetIndex, direction) {
      const nextIndex = ((targetIndex % TOTAL) + TOTAL) % TOTAL;
      if (nextIndex === currentIndex && slides[currentIndex].classList.contains('is-active')) {
        return;
      }

      const prevIndex = currentIndex;
      currentIndex = nextIndex;
      const dir = direction || 'next';

      slides.forEach((slide, i) => {
        slide.classList.remove('is-active', 'is-turning-out', 'is-turning-back');
        if (i === prevIndex && prevIndex !== currentIndex) {
          slide.classList.add(dir === 'prev' ? 'is-turning-back' : 'is-turning-out');
        } else if (i === currentIndex) {
          slide.classList.add('is-active');
        }
      });

      dots.forEach((dot, i) => {
        dot.setAttribute('aria-selected', String(i === currentIndex));
      });

      if (counterEl) {
        counterEl.textContent = `${currentIndex + 1} / ${TOTAL}`;
      }
    }

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    function startAuto() {
      if (prefersReducedMotion) return;
      stopAuto();
      autoTimer = setInterval(() => {
        goToSlide(currentIndex + 1, 'next');
      }, AUTO_INTERVAL_MS);
    }

    function pauseAndScheduleResume() {
      stopAuto();
      if (idleTimer) clearTimeout(idleTimer);
      if (!prefersReducedMotion) {
        idleTimer = setTimeout(() => {
          startAuto();
        }, IDLE_RESUME_MS);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        goToSlide(currentIndex - 1, 'prev');
        pauseAndScheduleResume();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        goToSlide(currentIndex + 1, 'next');
        pauseAndScheduleResume();
      });
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(dot.getAttribute('data-dot-index'));
        if (!Number.isNaN(idx)) {
          const dir = idx < currentIndex ? 'prev' : 'next';
          goToSlide(idx, dir);
          pauseAndScheduleResume();
        }
      });
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        goToSlide(currentIndex + 1, 'next');
        pauseAndScheduleResume();
      } else if (e.key === 'ArrowLeft') {
        goToSlide(currentIndex - 1, 'prev');
        pauseAndScheduleResume();
      }
    });

    // Instant page turn when tapping/clicking on the card or illustration (excluding buttons/links)
    let touchStartX = 0;
    let touchStartY = 0;
    let touchHandledSwipe = false;
    let touchStartedOnControl = false;

    track.addEventListener('click', (e) => {
      if (touchHandledSwipe) {
        touchHandledSwipe = false;
        return;
      }
      if (e.target.closest('a, button')) {
        pauseAndScheduleResume();
        return;
      }
      goToSlide(currentIndex + 1, 'next');
      pauseAndScheduleResume();
    });

    track.addEventListener(
      'touchstart',
      (e) => {
        if (!e.touches || e.touches.length === 0) return;
        touchStartedOnControl = Boolean(e.target.closest('a, button'));
        touchHandledSwipe = false;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        pauseAndScheduleResume();
      },
      { passive: true }
    );

    track.addEventListener(
      'touchend',
      (e) => {
        if (touchStartedOnControl || !e.changedTouches || e.changedTouches.length === 0) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;

        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          touchHandledSwipe = true;
          if (dx < 0) {
            goToSlide(currentIndex + 1, 'next');
          } else {
            goToSlide(currentIndex - 1, 'prev');
          }
          pauseAndScheduleResume();
        }
      },
      { passive: true }
    );

    // Pause when interacting with buttons/links inside slides
    track.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('focus', pauseAndScheduleResume);
    });

    goToSlide(0, 'next');
    startAuto();
  }

  document.addEventListener('DOMContentLoaded', () => {
    hydrateInvitation();
    initCountdown();
    initWhatsAppLinks();
    initCarousel();
  });
})();
