/**
 * SINGLE SOURCE OF TRUTH — PRIYANKA & AYANAV WEDDING INVITATION
 * -------------------------------------------------------------
 * All wedding details, dates, venue, photos, audio, and WhatsApp RSVP
 * configuration are centralized here. Every component reads from WEDDING.
 */

export const WEDDING = {
  couple: {
    bride: 'Priyanka',
    brideFull: 'Priyanka Deb',
    groom: 'Ayanav',
    groomFull: 'Ayanav Purkayastha',
    monogram: 'P & A',
    signOffLead: 'With love and regards',
    signOffFamily: 'Ayanav & Family',
  },

  blessing: {
    deity: 'Shri Shri Kanchakanti Mata',
    cardLine: 'With the divine blessings of Shri Shri Kanchakanti Mata.',
    inspiration: 'Shiva × Parvati — The Eternal Union of Shiva and Shakti',
    storyHeading: 'Some stories are written in the stars.',
    storyBody:
      'Inspired by the eternal union of Shiva and Parvati—where stillness meets strength and devotion meets grace—may love be our prayer, and togetherness our forever.',
    divineHeading: 'May our love be as eternal as the mountains.',
    divineBody:
      'As Shiva and Shakti are the balance of the universe, may our lives hold strength and tenderness, courage and compassion. May our home be filled with kindness, devotion, peace, and joy.',
    sentiment:
      'Your gracious presence and blessings will make this occasion even more special.',
  },

  events: {
    wedding: {
      id: 'wedding',
      eyebrow: 'EVENT 01 — THE WEDDING',
      title: 'Wedding Ceremony',
      shortDate: '26 January 2027',
      displayDate: 'Tuesday, 26 January 2027',
      bengaliDate: '11 Magh, 1433 Bengali Calendar',
      note: 'Blessed by Shri Shri Kanchakanti Mata.',
      isoDate: '2027-01-26',
      // Start of wedding date in Indian Standard Time (IST, +05:30)
      countdownTargetIso: '2027-01-26T00:00:00+05:30',
      calendarEndIso: '2027-01-27',
    },
    reception: {
      id: 'reception',
      eyebrow: 'EVENT 02 — THE CELEBRATION',
      title: 'Reception & Wedding Feast',
      shortDate: '30 January 2027',
      displayDate: 'Saturday, 30 January 2027',
      bengaliDate: '15 Magh, 1433 Bengali Calendar',
      hospitalityLabel: 'Hospitality begins',
      hospitalityTime: '6:00 PM',
      note: 'Hospitality begins at 6:00 PM.',
      isoDate: '2027-01-30',
      // 6:00 PM IST on Reception Day
      countdownTargetIso: '2027-01-30T18:00:00+05:30',
      calendarEndIso: '2027-01-31',
    },
  },

  venue: {
    name: 'Our Residence',
    locality: 'Kandigram, Udharbond',
    fullDisplay: 'Our Residence, Kandigram, Udharbond',
    // Area-level Google Maps query (no invented house pin)
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kandigram%2C+Udharbond',
  },

  assets: {
    // Cohesive devotional Shiva-Parvati & Mount Kailash layered art
    kailashBg: '/images/kailash-sanctuary-bg.jpg',
    shivaProfile: '/images/shiva-profile.jpg',
    parvatiProfile: '/images/parvati-profile.jpg',
    handClasp: '/images/sacred-hand-clasp.jpg',
    shivaParvatiTogether: '/images/shiva-parvati-together.jpg',
    // Original printed invitation image (rendered from supplied PDF) + PDF download
    originalInvitationImage: '/images/original-invitation.png',
    originalInvitationPdf: '/original-invitation.pdf',
  },

  // Real pre-wedding photographs (exact 4 uploaded originals; never substituted)
  photos: [
    {
      id: 'moment-01',
      src: '/images/prewedding-01.jpg',
      alt: 'Priyanka Deb and Ayanav Purkayastha standing on a golden sunlit lane',
      caption: 'A quiet promise beneath golden light',
      subcaption: 'Stillness & Devotion',
      orientation: 'landscape',
      objectPosition: '50% 52%',
    },
    {
      id: 'moment-02',
      src: '/images/prewedding-02.jpg',
      alt: 'Priyanka Deb and Ayanav Purkayastha in an intimate portrait beneath bamboo leaves',
      caption: 'Where grace meets quiet strength',
      subcaption: 'Hearts Aligned',
      orientation: 'portrait',
      objectPosition: '50% 38%',
    },
    {
      id: 'moment-03',
      src: '/images/prewedding-03.jpg',
      alt: 'Priyanka Deb and Ayanav Purkayastha standing together in a quiet forest grove',
      caption: 'Two paths walking toward one dawn',
      subcaption: 'Written in the Stars',
      orientation: 'portrait',
      objectPosition: '50% 42%',
    },
    {
      id: 'moment-04',
      src: '/images/prewedding-04.jpg',
      alt: 'Priyanka Deb and Ayanav Purkayastha seated together beside a forest stream',
      caption: 'Forever flowing like mountain waters',
      subcaption: 'Eternal Together',
      orientation: 'portrait',
      objectPosition: '50% 58%',
    },
  ],

  /**
   * AUDIO CONFIGURATION
   * Exact supplied soundtrack: ReelAudio-26963.mp3 (~36.9s).
   * Starts only after first guest interaction, fades in gently, and loops smoothly.
   */
  audio: {
    musicSrc: '/audio/ReelAudio-26963.mp3',
    defaultVolume: 0.62,
  },

  /**
   * WHATSAPP RSVP CONFIGURATION
   * Set `whatsappNumber` with country code & digits only (e.g. '919876543210').
   * Intentionally left empty until the family supplies their real number.
   * When blank, clicking RSVP opens WhatsApp's recipient chooser with the message prefilled.
   */
  rsvp: {
    whatsappNumber: '',
  },
};

export function getGuestName() {
  if (typeof window === 'undefined') return '';
  const raw = new URLSearchParams(window.location.search).get('to') || '';
  return raw.trim().replace(/[<>]/g, '').slice(0, 64);
}
