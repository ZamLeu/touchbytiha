/**
 * touchbytiha — Shared Booking Core Logic
 * Pure helpers for time slots, weekend/lead-time rules, pricing,
 * conflict detection, and WhatsApp message formatting.
 */

export const OPEN_MIN = 300;   // 05:00
export const CLOSE_MIN = 1200; // 20:00
export const SLOT_STEP_MIN = 30;

export const EVENT_TYPES = [
  'Nikah',
  'Tunang',
  'Sanding',
  'Bertandang',
  'Annual Dinner',
  'Event'
];

export const SKIN_TYPES = [
  'Normal',
  'Berminyak',
  'Kering',
  'Kombinasi',
  'Sensitif'
];

export const MANUAL_TRANSPORT_ID = 'manual';
export const MANUAL_TRANSPORT_LABEL = 'Lain-lain (Kira Manual)';

export const DEFAULT_QUOTATION_TEMPLATE = [
  '✨ *MAKEUP SERVICE QUOTATION* ✨',
  'No. Rujukan: {{bookingCode}}',
  '',
  '*Customer Details*',
  'Nama: {{clientName}}',
  'Tarikh: {{eventDate}}',
  'Majlis: {{eventType}}',
  'No. Telefon: {{phone}}',
  'Alamat: {{fullAddress}}',
  'Waktu Majlis: {{eventStartTime}}',
  'Nak Siap Pukul: {{readyByTime}} (Anggaran mula makeup: {{makeupStartTime}})',
  'Pax: {{pax}} orang',
  'Jenis Kulit: {{skinType}}',
  '',
  '*Makeup Package & Transport*',
  '• Pakej: {{package}}',
  '• Transport: {{transport}}',
  '',
  '*Optional Add-Ons*',
  '{{addons}}',
  '',
  '*Ringkasan Bayaran*',
  '• Jumlah Keseluruhan: *{{total}}*',
  '• Deposit (Kunci Slot): *{{deposit}}*',
  '• Baki Bayaran: *{{balance}}*',
  '',
  '*Terma & Syarat*',
  '1. Deposit {{deposit}} adalah tidak dikembalikan (non-refundable).',
  '2. Slot hanya akan dikunci selepas pembayaran deposit diterima (*first pay, first served*).',
  '3. Baki bayaran penuh wajib diselesaikan sekurang-kurangnya *1 hari sebelum majlis*.',
  '4. Untuk Contact Lens (jika berkenaan), sila maklumkan sekurang-kurangnya 1 minggu awal.',
  '',
  'Jika setuju dengan quotation ini, saya akan kongsikan QR untuk pembayaran deposit. Terima kasih kerana memilih *touchbytiha.*!'
].join('\n');

export const QUOTATION_PLACEHOLDERS = [
  '{{bookingCode}}',
  '{{clientName}}',
  '{{eventDate}}',
  '{{eventType}}',
  '{{phone}}',
  '{{fullAddress}}',
  '{{eventStartTime}}',
  '{{readyByTime}}',
  '{{makeupStartTime}}',
  '{{pax}}',
  '{{skinType}}',
  '{{package}}',
  '{{transport}}',
  '{{addons}}',
  '{{total}}',
  '{{deposit}}',
  '{{balance}}'
];

export const DEFAULT_BOOKING_SETTINGS = Object.freeze({
  whatsappNumber: '601137708023',
  depositAmount: 50,
  baseDurationHours: 2.5,
  extraPaxHours: 1.5,
  travelBufferHours: 1,
  leadTimeDays: 7,
  transportZones: [
    { id: 'ipoh', name: 'Ipoh', fee: 30 }
  ],
  openDates: {},
  quotationTemplate: '',
  defaultPublicTheme: 'auto',
  defaultAdminTheme: 'auto'
});

const MY_DAYS = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
const MY_MONTHS = [
  'Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun',
  'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'
];
const MY_MONTHS_FULL = [
  'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
  'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'
];

const EN_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const EN_DAYS_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];
const EN_MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

/**
 * Normalize bookingSettings from Firebase RTDB (handles array or map transportZones).
 * @param {Object|null|undefined} raw
 */
export function normalizeBookingSettings(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};

  let zones = [];
  if (Array.isArray(src.transportZones)) {
    zones = src.transportZones.filter(Boolean);
  } else if (src.transportZones && typeof src.transportZones === 'object') {
    zones = Object.entries(src.transportZones).map(([key, val]) => ({
      id: val?.id || key,
      name: val?.name || '',
      fee: Number(val?.fee) || 0
    }));
  }

  zones = zones
    .map((z, idx) => ({
      id: String(z.id || `zone-${idx + 1}`).trim(),
      name: String(z.name || '').trim(),
      fee: Math.max(0, Number(z.fee) || 0)
    }))
    .filter(z => z.name);

  if (!zones.length) {
    zones = DEFAULT_BOOKING_SETTINGS.transportZones.map(z => ({ ...z }));
  }

  const openDates = {};
  if (src.openDates && typeof src.openDates === 'object') {
    for (const [key, val] of Object.entries(src.openDates)) {
      if (!val || !/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
      const startMin = Number.isFinite(Number(val.startMin)) ? Number(val.startMin) : OPEN_MIN;
      const endMin = Number.isFinite(Number(val.endMin)) ? Number(val.endMin) : CLOSE_MIN;
      openDates[key] = {
        date: key,
        label: String(val.label || '').trim(),
        startMin: Math.max(0, Math.min(1380, startMin)),
        endMin: Math.max(startMin + 60, Math.min(1440, endMin))
      };
    }
  }

  const normalizeTheme = (val) => (val === 'light' || val === 'dark' ? val : 'auto');

  return {
    whatsappNumber: String(src.whatsappNumber || DEFAULT_BOOKING_SETTINGS.whatsappNumber).trim(),
    depositAmount: positiveOrDefault(src.depositAmount, DEFAULT_BOOKING_SETTINGS.depositAmount, true),
    baseDurationHours: positiveOrDefault(src.baseDurationHours, DEFAULT_BOOKING_SETTINGS.baseDurationHours),
    extraPaxHours: positiveOrDefault(src.extraPaxHours, DEFAULT_BOOKING_SETTINGS.extraPaxHours, true),
    travelBufferHours: positiveOrDefault(src.travelBufferHours, DEFAULT_BOOKING_SETTINGS.travelBufferHours, true),
    leadTimeDays: Math.round(positiveOrDefault(src.leadTimeDays, DEFAULT_BOOKING_SETTINGS.leadTimeDays, true)),
    transportZones: zones,
    openDates,
    quotationTemplate: typeof src.quotationTemplate === 'string' ? src.quotationTemplate : '',
    defaultPublicTheme: normalizeTheme(src.defaultPublicTheme),
    defaultAdminTheme: normalizeTheme(src.defaultAdminTheme)
  };
}

function positiveOrDefault(value, fallback, allowZero = false) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  if (allowZero ? num < 0 : num <= 0) return fallback;
  return num;
}

/**
 * Parse a price string like "RM200", "+RM25", or numeric value into a number.
 * @param {string|number} value
 * @returns {number}
 */
export function parsePrice(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const match = String(value || '').replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : 0;
}

/**
 * Format numeric Ringgit value.
 * @param {number} amount
 * @returns {string}
 */
export function formatRM(amount) {
  const num = Number(amount) || 0;
  const rounded = Math.round(num * 100) / 100;
  return Number.isInteger(rounded) ? `RM${rounded}` : `RM${rounded.toFixed(2)}`;
}

/**
 * Format a local Date object to YYYY-MM-DD.
 * @param {Date} date
 * @returns {string}
 */
export function toDateISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parse YYYY-MM-DD to a local Date at noon (immune to DST midnight shifts).
 * @param {string} iso
 * @returns {Date|null}
 */
export function parseDateISO(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ''))) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d, 12, 0, 0, 0);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}

/**
 * True when YYYY-MM-DD falls on Saturday (6) or Sunday (0).
 * @param {string} iso
 * @returns {boolean}
 */
export function isWeekendDate(iso) {
  const date = parseDateISO(iso);
  if (!date) return false;
  const day = date.getDay();
  return day === 0 || day === 6;
}

/**
 * Return today + leadTimeDays as YYYY-MM-DD in local time.
 * @param {number} [leadTimeDays=7]
 * @returns {string}
 */
export function getMinBookingDateISO(leadTimeDays = 7) {
  const now = new Date();
  const min = new Date(now.getFullYear(), now.getMonth(), now.getDate() + Math.max(0, Number(leadTimeDays) || 0), 12, 0, 0, 0);
  return toDateISO(min);
}

/**
 * Return Monday–Sunday ISO range for the current local calendar week.
 * @param {Date} [now=new Date()]
 * @returns {{weekStartISO: string, weekEndISO: string}}
 */
export function getCurrentWeekRangeISO(now = new Date()) {
  const day = now.getDay(); // 0=Sun, 1=Mon, ... 6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday, 12, 0, 0, 0);
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6, 12, 0, 0, 0);
  return {
    weekStartISO: toDateISO(monday),
    weekEndISO: toDateISO(sunday)
  };
}

/**
 * Check if a date is eligible for public booking:
 *   1. Manually opened by Admin in `openDates` (any weekday or short-notice weekend >= today, bypassing leadTimeDays), OR
 *   2. Regular Saturday/Sunday at or beyond `today + leadTimeDays`.
 * @param {string} iso
 * @param {number} [leadTimeDays=7]
 * @param {Object} [openDates={}]
 */
export function isEligibleBookingDate(iso, leadTimeDays = 7, openDates = {}) {
  const todayISO = toDateISO(new Date());
  if (openDates && openDates[iso] && iso >= todayISO) {
    return true;
  }
  if (!isWeekendDate(iso)) return false;
  return iso >= getMinBookingDateISO(leadTimeDays);
}

/**
 * Format YYYY-MM-DD to readable date in BM or EN.
 * @param {string} iso
 * @param {{fullMonth?: boolean, lang?: 'en'|'bm'}} [options]
 */
export function formatDateMY(iso, { fullMonth = false, lang = 'bm' } = {}) {
  const date = parseDateISO(iso);
  if (!date) return iso || '—';
  if (lang === 'en') {
    const dayName = (fullMonth ? EN_DAYS_FULL : EN_DAYS)[date.getDay()];
    const monthName = (fullMonth ? EN_MONTHS_FULL : EN_MONTHS)[date.getMonth()];
    return `${dayName}, ${date.getDate()} ${monthName} ${date.getFullYear()}`;
  }
  const dayName = MY_DAYS[date.getDay()];
  const monthName = (fullMonth ? MY_MONTHS_FULL : MY_MONTHS)[date.getMonth()];
  return `${dayName}, ${date.getDate()} ${monthName} ${date.getFullYear()}`;
}

/**
 * Format Month header for calendar: "December 2026" or "Disember 2026".
 * @param {number} year
 * @param {number} monthIndex - 0..11
 * @param {'en'|'bm'} [lang='bm']
 */
export function formatMonthYearMY(year, monthIndex, lang = 'bm') {
  const months = lang === 'en' ? EN_MONTHS_FULL : MY_MONTHS_FULL;
  return `${months[monthIndex]} ${year}`;
}

/**
 * Convert minutes from midnight to "HH:MM" (24h).
 * @param {number} totalMinutes
 * @returns {string}
 */
export function minutesToHHMM(totalMinutes) {
  const clamped = Math.max(0, Math.min(1440, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Convert "HH:MM" to minutes from midnight.
 * @param {string} hhmm
 * @returns {number}
 */
export function hhmmToMinutes(hhmm) {
  const match = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return NaN;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 24 || m < 0 || m > 59) return NaN;
  return h * 60 + m;
}

/**
 * Convert minutes from midnight or "HH:MM" into friendly 12h string (e.g., "8:30 AM").
 * @param {number|string} input
 * @returns {string}
 */
export function formatTime12h(input) {
  const mins = typeof input === 'number' ? input : hhmmToMinutes(input);
  if (!Number.isFinite(mins)) return String(input || '—');
  const h24 = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Compute makeup start time and blocked window [makeupStartMin, readyByMin + travelBufferMin].
 * Using [start, readyBy + buffer] guarantees consecutive bookings always keep at least
 * `travelBufferHours` between the end of one session and the start of the next.
 *
 * @param {number} readyByMin
 * @param {number} pax
 * @param {Object} settings
 * @param {{startMin?: number, endMin?: number}} [hoursOverride]
 */
export function computeBookingWindow(readyByMin, pax = 1, settings = DEFAULT_BOOKING_SETTINGS, hoursOverride = null) {
  const safePax = Math.max(1, Math.min(20, Math.round(Number(pax) || 1)));
  const baseHrs = Number(settings.baseDurationHours) || DEFAULT_BOOKING_SETTINGS.baseDurationHours;
  const extraHrs = Number(settings.extraPaxHours) >= 0 ? Number(settings.extraPaxHours) : DEFAULT_BOOKING_SETTINGS.extraPaxHours;
  const bufferHrs = Number(settings.travelBufferHours) >= 0 ? Number(settings.travelBufferHours) : DEFAULT_BOOKING_SETTINGS.travelBufferHours;

  const openMin = Number.isFinite(Number(hoursOverride?.startMin)) ? Number(hoursOverride.startMin) : OPEN_MIN;
  const closeMin = Number.isFinite(Number(hoursOverride?.endMin)) ? Number(hoursOverride.endMin) : CLOSE_MIN;

  const makeupDurationMin = Math.round((baseHrs + (safePax - 1) * extraHrs) * 60);
  const travelBufferMin = Math.round(bufferHrs * 60);
  const makeupStartMin = readyByMin - makeupDurationMin;
  const blockStartMin = makeupStartMin;
  const blockEndMin = readyByMin + travelBufferMin;
  const inOperatingHours = makeupStartMin >= openMin && readyByMin <= closeMin;

  return {
    pax: safePax,
    makeupDurationMin,
    travelBufferMin,
    makeupStartMin,
    readyByMin,
    blockStartMin,
    blockEndMin,
    inOperatingHours
  };
}

/**
 * Two half-open intervals [aStart, aEnd) and [bStart, bEnd) overlap iff aStart < bEnd && bStart < aEnd.
 */
export function rangesOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Normalize an `/availability/{YYYY-MM-DD}` record into an array of slot ranges.
 * @param {Object|null|undefined} dayAvail
 * @returns {Array<{id: string, startMin: number, endMin: number, type: string, label: string}>}
 */
export function getDaySlots(dayAvail) {
  if (!dayAvail || typeof dayAvail !== 'object') return [];
  const slotsObj = dayAvail.slots;
  if (!slotsObj || typeof slotsObj !== 'object') return [];
  return Object.entries(slotsObj)
    .filter(([, val]) => val && Number.isFinite(Number(val.startMin)) && Number.isFinite(Number(val.endMin)))
    .map(([id, val]) => ({
      id,
      startMin: Number(val.startMin),
      endMin: Number(val.endMin),
      type: val.type || 'booking',
      label: val.label || ''
    }))
    .sort((a, b) => a.startMin - b.startMin);
}

/**
 * Generate all `readyByTime` options (30-min steps within operating hours) for a given day & pax,
 * flagging which options conflict with locked slots or blocked full day.
 *
 * @param {Object|null|undefined} dayAvail
 * @param {number} pax
 * @param {Object} settings
 * @param {{startMin?: number, endMin?: number}|null} [hoursOverride]
 */
export function getReadyBySlotOptions(dayAvail, pax = 1, settings = DEFAULT_BOOKING_SETTINGS, hoursOverride = null) {
  const blockedFullDay = Boolean(dayAvail?.blockedFullDay);
  const existingSlots = getDaySlots(dayAvail);
  const openMin = Number.isFinite(Number(hoursOverride?.startMin)) ? Number(hoursOverride.startMin) : OPEN_MIN;
  const closeMin = Number.isFinite(Number(hoursOverride?.endMin)) ? Number(hoursOverride.endMin) : CLOSE_MIN;
  const options = [];

  for (let readyByMin = openMin + SLOT_STEP_MIN; readyByMin <= closeMin; readyByMin += SLOT_STEP_MIN) {
    const win = computeBookingWindow(readyByMin, pax, settings, hoursOverride);
    if (!win.inOperatingHours) continue;

    let available = !blockedFullDay;
    let reason = blockedFullDay ? 'Tarikh penuh / tidak tersedia' : '';

    if (available) {
      const conflict = existingSlots.find(slot =>
        rangesOverlap(win.blockStartMin, win.blockEndMin, slot.startMin, slot.endMin)
      );
      if (conflict) {
        available = false;
        reason = 'Slot sudah ditempah';
      }
    }

    options.push({
      readyByMin,
      readyByHHMM: minutesToHHMM(readyByMin),
      label: formatTime12h(readyByMin),
      makeupStartMin: win.makeupStartMin,
      makeupStartLabel: formatTime12h(win.makeupStartMin),
      makeupDurationMin: win.makeupDurationMin,
      blockStartMin: win.blockStartMin,
      blockEndMin: win.blockEndMin,
      available,
      reason
    });
  }

  return options;
}

/**
 * Determine whether a `pending` booking conflicts with any confirmed booking or locked availability slot.
 *
 * @param {Object} booking
 * @param {Object[]} allBookings
 * @param {Object} availabilityMap - Map of YYYY-MM-DD -> availability node
 * @returns {boolean}
 */
export function hasBookingConflict(booking, allBookings = [], availabilityMap = {}) {
  if (!booking || booking.status !== 'pending' || !booking.eventDate) return false;
  const start = Number(booking.startMin);
  const end = Number(booking.endMin);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return false;

  const dayAvail = availabilityMap?.[booking.eventDate];
  if (dayAvail?.blockedFullDay) return true;

  const lockedSlots = getDaySlots(dayAvail);
  if (lockedSlots.some(slot => slot.id !== booking.id && rangesOverlap(start, end, slot.startMin, slot.endMin))) {
    return true;
  }

  return allBookings.some(other =>
    other.id !== booking.id &&
    other.status === 'confirmed' &&
    other.eventDate === booking.eventDate &&
    rangesOverlap(start, end, Number(other.startMin), Number(other.endMin))
  );
}

/**
 * Generate a human-readable booking reference: TBT-YYYYMMDD-XXXX.
 * @param {string} eventDate
 * @returns {string}
 */
export function generateBookingCode(eventDate) {
  const datePart = String(eventDate || toDateISO(new Date())).replace(/-/g, '');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `TBT-${datePart}-${suffix}`;
}

/**
 * Format duration in minutes to readable text (e.g., 150 -> "2 hrs 30 mins" or "2 jam 30 minit").
 * @param {number} minutes
 * @param {'en'|'bm'} [lang='bm']
 * @returns {string}
 */
export function formatDurationMY(minutes, lang = 'bm') {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (lang === 'en') {
    const hLabel = hrs === 1 ? 'hr' : 'hrs';
    const mLabel = mins === 1 ? 'min' : 'mins';
    if (hrs && mins) return `${hrs} ${hLabel} ${mins} ${mLabel}`;
    if (hrs) return `${hrs} ${hLabel}`;
    return `${mins} ${mLabel}`;
  }
  if (hrs && mins) return `${hrs} jam ${mins} minit`;
  if (hrs) return `${hrs} jam`;
  return `${mins} minit`;
}

/**
 * Normalize Malaysian phone numbers to international format without "+".
 * @param {string} raw
 * @returns {string}
 */
export function sanitizeWhatsAppNumber(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `6${digits}`;
  if (digits.startsWith('1') && digits.length >= 9 && digits.length <= 10) return `60${digits}`;
  return digits;
}

/**
 * Build a WhatsApp click-to-chat URL.
 * @param {string} phone
 * @param {string} message
 * @returns {string}
 */
export function buildWhatsAppUrl(phone, message) {
  const clean = sanitizeWhatsAppNumber(phone);
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

/**
 * Format client-side WhatsApp message after submitting a booking or asking a question.
 * @param {Object} data
 * @param {{isQuestion?: boolean, lang?: 'en'|'bm'}} [options]
 */
export function buildClientWhatsAppMessage(data, { isQuestion = false, lang = 'bm' } = {}) {
  const isEN = lang === 'en';
  const lines = [];

  if (isQuestion) {
    lines.push(
      isEN
        ? 'Hi Tiha! I have a quick question before confirming my makeup booking:'
        : 'Hi Tihah! Saya ada soalan sebelum confirm booking makeup:'
    );
  } else {
    lines.push(
      isEN
        ? 'Hi Tiha! I just submitted a booking request via touchbytiha.my'
        : 'Hi Tihah! Saya baru hantar permohonan tempahan melalui website touchbytiha.my'
    );
    if (data.bookingCode) {
      lines.push(isEN ? `Reference No.: *${data.bookingCode}*` : `No. Rujukan: *${data.bookingCode}*`);
    }
  }

  lines.push('');
  lines.push(isEN ? '*Customer Details*' : '*Maklumat Pelanggan*');
  if (data.clientName) lines.push(`${isEN ? 'Name' : 'Nama'}: ${data.clientName}`);
  if (data.eventDate) lines.push(`${isEN ? 'Date' : 'Tarikh'}: ${formatDateMY(data.eventDate, { lang })}`);
  if (data.eventType) lines.push(`${isEN ? 'Event' : 'Majlis'}: ${data.eventType}`);
  if (data.phone) lines.push(`${isEN ? 'Phone' : 'No. Telefon'}: ${data.phone}`);
  if (data.fullAddress) lines.push(`${isEN ? 'Address' : 'Alamat'}: ${data.fullAddress}`);
  if (data.eventStartTime) lines.push(`${isEN ? 'Event Time' : 'Waktu Majlis'}: ${formatTime12h(data.eventStartTime)}`);
  if (data.readyByTime) {
    const startNote = Number.isFinite(Number(data.startMin))
      ? isEN
        ? ` (Est. makeup start: ${formatTime12h(Number(data.startMin))})`
        : ` (Anggaran mula makeup: ${formatTime12h(Number(data.startMin))})`
      : '';
    lines.push(`${isEN ? 'Ready By' : 'Nak Siap Pukul'}: ${formatTime12h(data.readyByTime)}${startNote}`);
  }
  if (data.pax) lines.push(`Pax: ${data.pax} ${isEN ? 'person(s)' : 'orang'}`);
  if (data.skinType) lines.push(`${isEN ? 'Skin Type' : 'Jenis Kulit'}: ${data.skinType}`);

  if (data.serviceTitle || data.transportZone) {
    lines.push('');
    lines.push(isEN ? '*Package & Estimate*' : '*Pakej & Anggaran Harga*');
    if (data.serviceTitle) {
      const unit = parsePrice(data.servicePrice);
      const paxCount = Number(data.pax) || 1;
      const pkgText = paxCount > 1
        ? `${data.serviceTitle} (${formatRM(unit)} × ${paxCount} pax)`
        : `${data.serviceTitle} (${formatRM(unit)})`;
      lines.push(`${isEN ? 'Package' : 'Pakej Utama'}: ${pkgText}`);
    }

    const addons = Array.isArray(data.addons) ? data.addons : [];
    if (addons.length) {
      const addonSummary = addons.map(a => `${a.title} (${a.price})`).join(', ');
      lines.push(`Add-on: ${addonSummary}`);
    }

    if (data.transportZone) {
      const isManual = data.transportZone === MANUAL_TRANSPORT_LABEL || data.transportZoneId === MANUAL_TRANSPORT_ID;
      lines.push(
        isManual && !(Number(data.transportFee) > 0)
          ? `Transport: ${data.transportZone} (${isEN ? 'Manual quote' : 'Perlu semakan caj'})`
          : `Transport: ${data.transportZone} (${formatRM(data.transportFee)})`
      );
    }

    if (Number.isFinite(Number(data.estimatedTotal)) && Number(data.estimatedTotal) > 0) {
      const dep = Number(data.depositAmount) || DEFAULT_BOOKING_SETTINGS.depositAmount;
      const balance = Math.max(0, Number(data.estimatedTotal) - dep);
      lines.push(`${isEN ? 'Estimated Total' : 'Anggaran Total'}: *${formatRM(data.estimatedTotal)}*`);
      lines.push(`Deposit: ${formatRM(dep)} | ${isEN ? 'Balance' : 'Baki'}: ${formatRM(balance)}`);
    }
  }

  lines.push('');
  if (isQuestion) {
    lines.push(
      isEN
        ? 'I have a question before confirming my booking — could we discuss this date/package?'
        : 'Saya ada soalan sebelum confirm booking — boleh saya tanya berkenaan tarikh/pakej ini?'
    );
  } else {
    lines.push(
      isEN
        ? 'Please review and share the official quotation & QR for the deposit payment. Thank you!'
        : 'Mohon semak & kongsikan quotation serta QR untuk pembayaran deposit ya. Terima kasih!'
    );
  }

  return lines.join('\n');
}

/**
 * Format Tiha's official Admin WhatsApp Quotation message using either her
 * custom template (`settings.quotationTemplate`) or `DEFAULT_QUOTATION_TEMPLATE`.
 * @param {Object} booking
 * @param {Object} settings
 */
export function buildQuotationWhatsAppMessage(booking, settings = DEFAULT_BOOKING_SETTINGS) {
  const deposit = Number(booking.depositAmount) || settings.depositAmount || 50;
  const total = Number(booking.estimatedTotal) || 0;
  const balance = Math.max(0, total - deposit);
  const paxCount = Number(booking.pax) || 1;
  const unitPrice = parsePrice(booking.servicePrice);
  const pkgLine = paxCount > 1
    ? `${booking.serviceTitle} (${formatRM(unitPrice)} × ${paxCount} pax = ${formatRM(unitPrice * paxCount)})`
    : `${booking.serviceTitle} — ${formatRM(unitPrice)}`;

  const addons = Array.isArray(booking.addons) ? booking.addons : [];
  const addonsBlock = addons.length
    ? addons.map(a => `• ${a.title} (${a.price})`).join('\n')
    : '• Tiada add-on dipilih (Boleh tambah Fake Eyelashes / Contact Lens / Hijab Styling jika perlu)';

  const isManualTransport = booking.transportZone === MANUAL_TRANSPORT_LABEL && !(Number(booking.transportFee) > 0);
  const transportLine = isManualTransport
    ? `${booking.transportZone} — Akan dimaklumkan`
    : `${booking.transportZone || 'Transport'} — ${formatRM(booking.transportFee)}`;

  const makeupStartText = Number.isFinite(Number(booking.startMin))
    ? formatTime12h(Number(booking.startMin))
    : '—';

  const template = (settings?.quotationTemplate && settings.quotationTemplate.trim())
    ? settings.quotationTemplate
    : DEFAULT_QUOTATION_TEMPLATE;

  const replacements = {
    '{{bookingCode}}': booking.bookingCode || '—',
    '{{clientName}}': booking.clientName || '—',
    '{{eventDate}}': formatDateMY(booking.eventDate, { fullMonth: true }),
    '{{eventType}}': booking.eventType || '—',
    '{{phone}}': booking.phone || '—',
    '{{fullAddress}}': booking.fullAddress || '—',
    '{{eventStartTime}}': booking.eventStartTime ? formatTime12h(booking.eventStartTime) : '—',
    '{{readyByTime}}': booking.readyByTime ? formatTime12h(booking.readyByTime) : '—',
    '{{makeupStartTime}}': makeupStartText,
    '{{pax}}': String(paxCount),
    '{{skinType}}': booking.skinType || '—',
    '{{package}}': pkgLine,
    '{{transport}}': transportLine,
    '{{addons}}': addonsBlock,
    '{{total}}': formatRM(total),
    '{{deposit}}': formatRM(deposit),
    '{{balance}}': formatRM(balance)
  };

  let output = template;
  for (const [token, value] of Object.entries(replacements)) {
    output = output.replaceAll(token, value);
  }
  return output;
}
