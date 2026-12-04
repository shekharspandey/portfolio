/**
 * ============================================================================
 * ENGAGEMENT INVITATION CONFIGURATION — SHEKHAR & DIPIKA
 * ============================================================================
 * Centralized configuration for all event details.
 * Update any field below to change the invitation text, date, venue, or links.
 * ============================================================================
 */

window.ENGAGEMENT_CONFIG = {
  // 1. Top Sanskrit Mangalacharan & Hindi Meaning
  mangalacharan: {
    shloka: "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥",
    meaning: "हे विशालकाय एवं करोड़ों सूर्यों के समान तेजस्वी श्रीगणेश, हमारे समस्त शुभ कार्य सदैव निर्विघ्न पूर्ण करें।",
  },

  // 2. Couple Names & Bilingual Invitation Message
  couple: {
    groom: "Shekhar",
    bride: "Dipika",
    kicker: "Engagement Ceremony",
    invitationMessage:
      "With the blessings of our families and elders, we joyfully invite you to celebrate our Engagement Ceremony",
  },

  // 3. Date & Countdown Target
  // Note: No specific ceremony time was provided, so `isoTarget` defaults to
  // the start of the engagement date (00:00:00 IST, +05:30).
  event: {
    pageTitle: "Engagement Invitation — Shekhar & Dipika | 14 December 2026",
    isoTarget: "2026-12-14T00:00:00+05:30",
    isoEndOfDay: "2026-12-14T23:59:59+05:30",
    dateDisplay: "Monday, 14 December 2026",
    todayBadge: "Countdown Completed · 14 December 2026",
    todayTitle: "Engagement is Today!",
    todaySubtitle: "शुभ सगाई आज है · We look forward to celebrating this joyous day with you.",
    pastMessage: "Happily Engaged · आपके स्नेह एवं आशीर्वाद के लिए हृदय से धन्यवाद।",
  },

  // 4. Venue & Google Maps Location
  venue: {
    name: "Solitaire Resort and Banquet Hall",
    city: "Pilibhit, Uttar Pradesh",
    display: "Solitaire Resort and Banquet Hall, Pilibhit",
    googleMapsUrl: "https://maps.app.goo.gl/5PmrsoZZetPqZ7sz6",
  },

  // 5. WhatsApp RSVP & Sharing Configuration
  whatsapp: {
    rsvpNumber: "918392947045",
    rsvpMessage: "Namaste! Confirming my presence for Shekhar & Dipika's Engagement Ceremony on 14 December 2026 at Solitaire Resort and Banquet Hall, Pilibhit.",
    canonicalUrl: "https://shekharpandey.com/engagement/",
    sharePrefix: "सप्रेम नमस्कार! You are warmly invited to the Engagement Ceremony of Shekhar & Dipika. View the digital invitation:",
  },

  // 6. Bottom Closing Note (Warm family signature — no shloka)
  closing: {
    line: "With love and blessings from our entire family, we invite you to join us in celebrating this beautiful beginning ❤️",
    subline: "Your presence and blessings mean the world to us.",
  },
};
