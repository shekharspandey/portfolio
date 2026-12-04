/**
 * ============================================================================
 * Engagement Invitation Controller — Shekhar & Dipika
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

  /* 1. Hydrate Card Content from Centralized Config */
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
    setText('mangal-meaning', mangal.meaning || '');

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
    setText('closing-subline', closing.subline || '');
  }

  /* 2. Live Countdown (Days, Hours, Minutes) & "Engagement is Today" State */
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
    const gridEl = document.getElementById('countdown-grid');
    const todayBannerEl = document.getElementById('today-banner');
    const todayBadgeEl = document.getElementById('today-badge');
    const todayTitleEl = document.getElementById('today-title');
    const todaySubEl = document.getElementById('today-sub');
    const pastEl = document.getElementById('countdown-done');

    if (!daysEl || !hoursEl || !minsEl) return;

    function pad(n) {
      return String(Math.max(0, n)).padStart(2, '0');
    }

    let timerId = null;

    function tick() {
      if (Number.isNaN(targetTime)) return;
      const now = Date.now();
      const diff = targetTime - now;

      // On the engagement day (14 Dec 2026): Countdown Completed -> Engagement is Today!
      if (diff <= 0 && now <= endOfDayTime) {
        if (kickerEl) kickerEl.style.display = 'none';
        if (gridEl) gridEl.style.display = 'none';
        if (pastEl) pastEl.style.display = 'none';
        if (todayBannerEl) todayBannerEl.style.display = 'flex';
        if (todayBadgeEl) todayBadgeEl.textContent = event.todayBadge || 'Countdown Completed · 14 December 2026';
        if (todayTitleEl) todayTitleEl.textContent = event.todayTitle || 'Engagement is Today!';
        if (todaySubEl) {
          todaySubEl.textContent =
            event.todaySubtitle || 'शुभ सगाई आज है · We look forward to celebrating with you.';
        }
        return;
      }

      // After the engagement day
      if (now > endOfDayTime) {
        if (kickerEl) kickerEl.style.display = 'none';
        if (gridEl) gridEl.style.display = 'none';
        if (todayBannerEl) todayBannerEl.style.display = 'none';
        if (pastEl) {
          pastEl.textContent =
            event.pastMessage || 'Happily Engaged · आपके स्नेह एवं आशीर्वाद के लिए धन्यवाद।';
          pastEl.style.display = 'block';
        }
        if (timerId) clearInterval(timerId);
        return;
      }

      // Countdown before 14 Dec 2026 (Days, Hours, Minutes)
      daysEl.textContent = pad(Math.floor(diff / (1000 * 60 * 60 * 24)));
      hoursEl.textContent = pad(Math.floor((diff / (1000 * 60 * 60)) % 24));
      minsEl.textContent = pad(Math.floor((diff / (1000 * 60)) % 60));
    }

    tick();
    timerId = setInterval(tick, 1000);
  }

  /* 3. WhatsApp Share & RSVP Links */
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
        `शुभ दिनांक (Date): ${event.dateDisplay || ''}`,
        `समारोह स्थल (Venue): ${venue.display || ''}`,
        `Directions: ${venue.googleMapsUrl || ''}`,
      ];
      shareBtn.href = `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
    }

    const rsvpBtn = document.getElementById('rsvp-whatsapp-btn');
    if (rsvpBtn && wa.rsvpNumber) {
      const cleanNum = String(wa.rsvpNumber).replace(/[^\d]/g, '');
      const rsvpMsg = wa.rsvpMessage || `Namaste! Confirming my presence for ${couple.groom || 'Shekhar'} & ${couple.bride || 'Dipika'}'s Engagement Ceremony.`;
      rsvpBtn.href = `https://wa.me/${cleanNum}?text=${encodeURIComponent(rsvpMsg)}`;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    hydrateInvitation();
    initCountdown();
    initWhatsAppLinks();
  });
})();
