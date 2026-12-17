/**
 * touchbytiha — Public Client Booking Module
 *
 * Uses plain fetch() REST API (cache: 'no-store') for:
 *   - GET  ${DATABASE_URL}/bookingSettings.json
 *   - GET  ${DATABASE_URL}/availability/{YYYY-MM-DD}.json
 *   - POST ${DATABASE_URL}/bookings.json
 *
 * Never uses the 3-tier content cache for availability or booking settings,
 * so clients always see live slot availability.
 */

import { $ } from '../utils/dom.js';
import { DATABASE_URL } from '../firebase-config.js';
import { getLang, t } from '../utils/i18n.js';
import { applySiteDefaultTheme } from './theme.js';
import {
  DEFAULT_BOOKING_SETTINGS,
  EVENT_TYPES,
  SKIN_TYPES,
  MANUAL_TRANSPORT_ID,
  MANUAL_TRANSPORT_LABEL,
  normalizeBookingSettings,
  parsePrice,
  formatRM,
  toDateISO,
  parseDateISO,
  isWeekendDate,
  getMinBookingDateISO,
  isEligibleBookingDate,
  formatDateMY,
  formatMonthYearMY,
  hhmmToMinutes,
  formatTime12h,
  formatDurationMY,
  computeBookingWindow,
  getReadyBySlotOptions,
  generateBookingCode,
  buildWhatsAppUrl,
  buildClientWhatsAppMessage
} from '../utils/booking-core.js';

const REQUEST_TIMEOUT = 8000;

let settings = normalizeBookingSettings(DEFAULT_BOOKING_SETTINGS);
let mainServices = [];
let addonServices = [];

const state = {
  viewYear: 2026,
  viewMonth: 0, // 0..11
  selectedDate: '',
  dayAvailability: null,
  loadingAvailability: false,
  pax: 1,
  selectedReadyBy: '', // "HH:MM"
  selectedServiceIndex: 0,
  selectedAddonIndexes: new Set(),
  selectedZoneId: '',
  paxSkinTypes: [SKIN_TYPES[0]],
  submitting: false
};

let lastCreatedBooking = null;

/**
 * Initialize the booking section on the public landing page.
 * @param {Object[]} services - From /content/services
 */
export async function initBooking(services = []) {
  const root = $('#booking');
  if (!root) return;

  mainServices = (services || []).filter(s => s.type !== 'addon');
  addonServices = (services || []).filter(s => s.type === 'addon');

  populateStaticSelects();
  renderServiceOptions();
  renderAddonOptions();
  bindControls();

  // Start calendar on the month of the earliest bookable weekend
  const initialMin = parseDateISO(getMinBookingDateISO(settings.leadTimeDays)) || new Date();
  state.viewYear = initialMin.getFullYear();
  state.viewMonth = initialMin.getMonth();
  refreshLocalizedUI();

  // Re-render all dynamic labels cleanly whenever user toggles EN / BM
  window.addEventListener('touchbytiha:langchange', () => {
    refreshLocalizedUI();
    if (lastCreatedBooking && !$('#booking-success')?.hidden) {
      updateSuccessViewContent(lastCreatedBooking);
    }
  });

  // Fetch live booking settings via REST (no-store)
  const remoteSettings = await fetchJsonNoStore(`${DATABASE_URL}/bookingSettings.json`);
  if (remoteSettings) {
    settings = normalizeBookingSettings(remoteSettings);
    applySiteDefaultTheme(settings.defaultPublicTheme, { scope: 'public' });
    const updatedMin = parseDateISO(getMinBookingDateISO(settings.leadTimeDays)) || new Date();
    if (!state.selectedDate) {
      state.viewYear = updatedMin.getFullYear();
      state.viewMonth = updatedMin.getMonth();
    }
    refreshLocalizedUI();
  }

  // Allow "Book Now" buttons in Services section to pre-select a package
  bindServicePreselect();
}

function refreshLocalizedUI() {
  renderCalendar();
  renderTransportOptions();
  renderAddonOptions();
  updatePaxUI();
  renderTimeSlots();
  updateSummary();
}

/* ------------------------------------------------------------------ */
/* Live REST Helpers (never cached)                                    */
/* ------------------------------------------------------------------ */

async function fetchJsonNoStore(url) {
  if (!DATABASE_URL) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  try {
    const res = await fetch(url, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function postBookingToRTDB(record) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);
  try {
    const res = await fetch(`${DATABASE_URL}/bookings.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
      cache: 'no-store',
      signal: controller.signal
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody?.error || `HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/* ------------------------------------------------------------------ */
/* Static & Dynamic Field Setup                                        */
/* ------------------------------------------------------------------ */

function populateStaticSelects() {
  const eventSelect = $('#booking-event-type');
  if (eventSelect) {
    eventSelect.textContent = '';
    EVENT_TYPES.forEach(type => {
      const opt = document.createElement('option');
      opt.value = type;
      opt.textContent = type;
      eventSelect.appendChild(opt);
    });
  }

  renderSkinTypeSelector();
}

function syncPaxSkinTypes() {
  while (state.paxSkinTypes.length < state.pax) {
    state.paxSkinTypes.push(SKIN_TYPES[0]);
  }
  if (state.paxSkinTypes.length > state.pax) {
    state.paxSkinTypes.length = state.pax;
  }
}

function translateSkinLabel(skinKey) {
  return t(`skin.${skinKey}`);
}

function formatSkinTypesSummary() {
  syncPaxSkinTypes();
  if (state.pax <= 1) return translateSkinLabel(state.paxSkinTypes[0] || SKIN_TYPES[0]);

  const counts = new Map();
  for (const skin of state.paxSkinTypes) {
    const display = translateSkinLabel(skin);
    counts.set(display, (counts.get(display) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([skin, count]) => `${count} ${skin}`)
    .join(', ');
}

function renderSkinTypeSelector() {
  const skinWrap = $('#booking-skin-pills');
  if (!skinWrap) return;

  syncPaxSkinTypes();
  skinWrap.textContent = '';

  if (state.pax === 1) {
    skinWrap.className = 'choice-pills';
    const current = state.paxSkinTypes[0];
    SKIN_TYPES.forEach(skin => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice-pill${skin === current ? ' is-selected' : ''}`;
      btn.dataset.skin = skin;
      btn.setAttribute('aria-pressed', String(skin === current));
      btn.textContent = translateSkinLabel(skin);
      btn.addEventListener('click', () => {
        state.paxSkinTypes[0] = skin;
        renderSkinTypeSelector();
      });
      skinWrap.appendChild(btn);
    });
    return;
  }

  // Multi-pax: show one clean selector row per pax + live grouped summary
  skinWrap.className = 'skin-pax-list';

  for (let i = 0; i < state.pax; i++) {
    const row = document.createElement('label');
    row.className = 'skin-pax-row';

    const label = document.createElement('span');
    label.className = 'skin-pax-label';
    label.textContent = i === 0
      ? t('booking.skinPaxMain')
      : t('booking.skinPaxOther', { n: i + 1 });

    const select = document.createElement('select');
    select.className = 'binput skin-pax-select';
    select.setAttribute('aria-label', `${t('booking.skinTypeLabel')} Pax ${i + 1}`);
    SKIN_TYPES.forEach(skin => {
      const opt = document.createElement('option');
      opt.value = skin;
      opt.textContent = translateSkinLabel(skin);
      select.appendChild(opt);
    });
    select.value = state.paxSkinTypes[i] || SKIN_TYPES[0];
    select.addEventListener('change', () => {
      state.paxSkinTypes[i] = select.value;
      const summaryEl = $('.skin-pax-summary', skinWrap);
      if (summaryEl) {
        summaryEl.textContent = t('booking.skinSummary', { summary: formatSkinTypesSummary() });
      }
    });

    row.append(label, select);
    skinWrap.appendChild(row);
  }

  const summary = document.createElement('p');
  summary.className = 'skin-pax-summary';
  summary.textContent = t('booking.skinSummary', { summary: formatSkinTypesSummary() });
  skinWrap.appendChild(summary);
}

function renderServiceOptions() {
  const select = $('#booking-service');
  if (!select) return;
  select.textContent = '';

  if (!mainServices.length) {
    const opt = document.createElement('option');
    opt.value = '0';
    opt.textContent = 'Makeup Service';
    select.appendChild(opt);
    return;
  }

  mainServices.forEach((service, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = `${service.title} — ${service.price}`;
    select.appendChild(opt);
  });

  select.value = String(state.selectedServiceIndex);
}

function renderAddonOptions() {
  const wrap = $('#booking-addons');
  const noteEl = $('#booking-lens-note');
  if (!wrap) return;
  wrap.textContent = '';

  if (!addonServices.length) {
    const empty = document.createElement('p');
    empty.className = 'booking-hint';
    empty.textContent = t('booking.addonsEmpty');
    wrap.appendChild(empty);
    if (noteEl) noteEl.hidden = true;
    return;
  }

  const hasContactLens = addonServices.some(a =>
    String(a.title || '').toLowerCase().includes('lens')
  );
  if (noteEl) {
    noteEl.hidden = !hasContactLens;
  }

  addonServices.forEach((addon, idx) => {
    const checked = state.selectedAddonIndexes.has(idx);
    const label = document.createElement('label');
    label.className = `booking-addon-item${checked ? ' is-checked' : ''}`;

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = String(idx);
    cb.checked = checked;
    cb.addEventListener('change', () => {
      if (cb.checked) state.selectedAddonIndexes.add(idx);
      else state.selectedAddonIndexes.delete(idx);
      label.classList.toggle('is-checked', cb.checked);
      updateSummary();
    });

    const titleSpan = document.createElement('span');
    titleSpan.className = 'booking-addon-title';
    titleSpan.textContent = addon.title;

    const priceSpan = document.createElement('span');
    priceSpan.className = 'booking-addon-price';
    priceSpan.textContent = addon.price;

    label.append(cb, titleSpan, priceSpan);
    wrap.appendChild(label);
  });
}

function renderTransportOptions() {
  const select = $('#booking-transport');
  if (!select) return;
  const prev = state.selectedZoneId;
  select.textContent = '';

  settings.transportZones.forEach(zone => {
    const opt = document.createElement('option');
    opt.value = zone.id;
    opt.textContent = `${zone.name} — ${formatRM(zone.fee)}`;
    select.appendChild(opt);
  });

  const manualOpt = document.createElement('option');
  manualOpt.value = MANUAL_TRANSPORT_ID;
  manualOpt.textContent = t('booking.transportManual');
  select.appendChild(manualOpt);

  if (prev && (prev === MANUAL_TRANSPORT_ID || settings.transportZones.some(z => z.id === prev))) {
    state.selectedZoneId = prev;
  } else {
    state.selectedZoneId = settings.transportZones[0]?.id || MANUAL_TRANSPORT_ID;
  }
  select.value = state.selectedZoneId;

  const manualHint = $('#booking-transport-hint');
  if (manualHint) {
    manualHint.hidden = state.selectedZoneId !== MANUAL_TRANSPORT_ID;
  }
}

function bindServicePreselect() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('.service-link[data-service-title]');
    if (!link) return;
    const targetTitle = link.dataset.serviceTitle;
    const idx = mainServices.findIndex(s => s.title === targetTitle);
    if (idx >= 0) {
      state.selectedServiceIndex = idx;
      const select = $('#booking-service');
      if (select) select.value = String(idx);
      updateSummary();
    }
  });
}

/* ------------------------------------------------------------------ */
/* Event Bindings                                                      */
/* ------------------------------------------------------------------ */

function bindControls() {
  $('#cal-prev')?.addEventListener('click', () => shiftMonth(-1));
  $('#cal-next')?.addEventListener('click', () => shiftMonth(1));

  $('#pax-dec')?.addEventListener('click', () => changePax(-1));
  $('#pax-inc')?.addEventListener('click', () => changePax(1));

  $('#booking-service')?.addEventListener('change', (e) => {
    state.selectedServiceIndex = Number(e.target.value) || 0;
    updateSummary();
  });

  $('#booking-transport')?.addEventListener('change', (e) => {
    state.selectedZoneId = e.target.value;
    const manualHint = $('#booking-transport-hint');
    if (manualHint) manualHint.hidden = state.selectedZoneId !== MANUAL_TRANSPORT_ID;
    updateSummary();
  });

  const form = $('#booking-form');
  form?.addEventListener('input', (e) => {
    const el = e.target;
    if (el.classList?.contains('is-invalid')) {
      el.classList.remove('is-invalid');
    }
    hideFormError();
  });

  form?.addEventListener('submit', handleBookingSubmit);
  $('#booking-whatsapp-ask')?.addEventListener('click', handleAskWhatsApp);
  $('#booking-reset-btn')?.addEventListener('click', resetBookingFlow);
}

/* ------------------------------------------------------------------ */
/* Step 1: Weekend-Only Calendar & Live Availability                   */
/* ------------------------------------------------------------------ */

function shiftMonth(delta) {
  const next = new Date(state.viewYear, state.viewMonth + delta, 1, 12, 0, 0, 0);
  const now = new Date();
  const minMonthStart = new Date(now.getFullYear(), now.getMonth(), 1, 12, 0, 0, 0);
  if (next < minMonthStart) return;
  const maxMonthStart = new Date(now.getFullYear(), now.getMonth() + 12, 1, 12, 0, 0, 0);
  if (next > maxMonthStart) return;

  state.viewYear = next.getFullYear();
  state.viewMonth = next.getMonth();
  renderCalendar();
}

function renderCalendar() {
  const labelEl = $('#cal-month-label');
  const grid = $('#cal-days');
  const prevBtn = $('#cal-prev');
  if (!labelEl || !grid) return;

  const lang = getLang();
  labelEl.textContent = formatMonthYearMY(state.viewYear, state.viewMonth, lang);

  const now = new Date();
  const todayISO = toDateISO(now);
  const atMinMonth = state.viewYear === now.getFullYear() && state.viewMonth === now.getMonth();
  if (prevBtn) prevBtn.disabled = atMinMonth;

  const minDateISO = getMinBookingDateISO(settings.leadTimeDays);
  const leadNote = $('#booking-lead-note');
  if (leadNote) {
    leadNote.textContent = t('booking.leadNote', { days: settings.leadTimeDays });
  }

  const hasFutureOpenDates = Object.keys(settings.openDates || {}).some(d => d >= todayISO);
  const extraLegend = $('#cal-legend-extra');
  if (extraLegend) extraLegend.hidden = !hasFutureOpenDates;

  grid.textContent = '';

  const firstOfMonth = new Date(state.viewYear, state.viewMonth, 1, 12, 0, 0, 0);
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();

  for (let i = 0; i < startOffset; i++) {
    const spacer = document.createElement('span');
    spacer.className = 'cal-spacer';
    spacer.setAttribute('aria-hidden', 'true');
    grid.appendChild(spacer);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(state.viewYear, state.viewMonth, day, 12, 0, 0, 0);
    const iso = toDateISO(dateObj);
    const weekend = isWeekendDate(iso);
    const isExtraOpen = Boolean(settings.openDates?.[iso]) && iso >= todayISO;
    const eligible = isExtraOpen || (weekend && iso >= minDateISO);
    const isSelected = iso === state.selectedDate;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cal-day';
    if (isExtraOpen) btn.classList.add('is-extra-open');
    else if (weekend) btn.classList.add('is-weekend');
    if (isSelected) btn.classList.add('is-selected');
    btn.textContent = String(day);
    btn.disabled = !eligible;
    btn.setAttribute('aria-label', formatDateMY(iso, { fullMonth: true, lang }));
    btn.setAttribute('aria-pressed', String(isSelected));

    if (eligible) {
      btn.addEventListener('click', () => selectDate(iso));
    }

    grid.appendChild(btn);
  }
}

async function selectDate(iso) {
  state.selectedDate = iso;
  state.selectedReadyBy = '';
  state.dayAvailability = null;
  state.loadingAvailability = true;

  renderCalendar();
  syncSelectedDateDisplay();
  renderTimeSlots();
  updateSummary();

  const data = await fetchJsonNoStore(`${DATABASE_URL}/availability/${iso}.json`);
  if (state.selectedDate !== iso) return;

  state.loadingAvailability = false;
  state.dayAvailability = data || null;
  renderTimeSlots();
  updateSummary();
}

function changePax(delta) {
  const next = Math.max(1, Math.min(20, state.pax + delta));
  if (next === state.pax) return;
  state.pax = next;
  state.selectedReadyBy = '';
  updatePaxUI();
  if (state.selectedDate) renderTimeSlots();
  updateSummary();
}

function updatePaxUI() {
  const lang = getLang();
  const valEl = $('#pax-value');
  const decBtn = $('#pax-dec');
  const incBtn = $('#pax-inc');
  const durEl = $('#booking-duration-note');

  if (valEl) valEl.textContent = String(state.pax);
  if (decBtn) decBtn.disabled = state.pax <= 1;
  if (incBtn) incBtn.disabled = state.pax >= 20;

  const win = computeBookingWindow(600, state.pax, settings);
  if (durEl) {
    durEl.textContent = t('booking.durationNote', {
      pax: state.pax,
      duration: formatDurationMY(win.makeupDurationMin, lang)
    });
  }

  syncSelectedDateDisplay();
  renderSkinTypeSelector();
}

function renderTimeSlots() {
  const lang = getLang();
  const grid = $('#booking-slots');
  const statusEl = $('#booking-slots-status');
  const schedulePreview = $('#booking-schedule-preview');
  const morningNote = $('#booking-morning-note');
  if (!grid || !statusEl) return;

  grid.textContent = '';
  if (schedulePreview) schedulePreview.hidden = true;
  if (morningNote) morningNote.hidden = true;

  if (!state.selectedDate) {
    statusEl.textContent = t('booking.slotsPickDate');
    statusEl.hidden = false;
    return;
  }

  if (state.loadingAvailability) {
    statusEl.textContent = t('booking.slotsLoading');
    statusEl.hidden = false;
    return;
  }

  const openOverride = settings.openDates?.[state.selectedDate] || null;
  const options = getReadyBySlotOptions(state.dayAvailability, state.pax, settings, openOverride);

  if (state.dayAvailability?.blockedFullDay || !options.some(o => o.available)) {
    statusEl.textContent = state.dayAvailability?.blockedFullDay
      ? t('booking.slotsFullDay')
      : t('booking.slotsNoneForPax', { pax: state.pax });
    statusEl.hidden = false;
    return;
  }

  statusEl.hidden = true;

  if (state.selectedReadyBy && !options.some(o => o.readyByHHMM === state.selectedReadyBy && o.available)) {
    state.selectedReadyBy = '';
  }

  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `slot-btn${state.selectedReadyBy === opt.readyByHHMM ? ' is-selected' : ''}`;
    btn.disabled = !opt.available;
    btn.setAttribute('aria-pressed', String(state.selectedReadyBy === opt.readyByHHMM));
    btn.textContent = opt.label;
    if (!opt.available) {
      btn.title = opt.reason || 'Unavailable';
    } else {
      btn.addEventListener('click', () => {
        state.selectedReadyBy = opt.readyByHHMM;
        renderTimeSlots();
        syncSelectedDateDisplay();
        updateSummary();
      });
    }
    grid.appendChild(btn);
  });

  if (state.selectedReadyBy && schedulePreview) {
    const chosen = options.find(o => o.readyByHHMM === state.selectedReadyBy);
    if (chosen) {
      schedulePreview.textContent = t('booking.schedulePreview', {
        ready: chosen.label,
        start: chosen.makeupStartLabel,
        duration: formatDurationMY(chosen.makeupDurationMin, lang)
      });
      schedulePreview.hidden = false;

      if (morningNote) {
        morningNote.textContent = t('booking.morningChargeNote');
        morningNote.hidden = chosen.readyByMin > 450; // Show for 7:30 AM (450 min) or earlier
      }
    }
  }
}

function syncSelectedDateDisplay() {
  const lang = getLang();
  const dateOut = $('#booking-selected-date-display');
  const timeOut = $('#booking-selected-time-display');
  const paxOut = $('#booking-selected-pax-display');

  if (dateOut) {
    dateOut.textContent = state.selectedDate
      ? formatDateMY(state.selectedDate, { fullMonth: true, lang })
      : t('booking.notSelected');
  }
  if (timeOut) {
    timeOut.textContent = state.selectedReadyBy
      ? formatTime12h(state.selectedReadyBy)
      : t('booking.notSelected');
  }
  if (paxOut) {
    paxOut.textContent = t('booking.paxUnit', { pax: state.pax });
  }
}

/* ------------------------------------------------------------------ */
/* Live Price Summary                                                  */
/* ------------------------------------------------------------------ */

function computeSelectionSnapshot() {
  const service = mainServices[state.selectedServiceIndex] || { title: 'Makeup', price: 'RM0' };
  const serviceUnit = parsePrice(service.price);
  const serviceSubtotal = serviceUnit * state.pax;

  const addons = Array.from(state.selectedAddonIndexes)
    .sort((a, b) => a - b)
    .map(i => addonServices[i])
    .filter(Boolean)
    .map(a => ({ title: a.title, price: a.price, amount: parsePrice(a.price) }));

  const addonsSubtotal = addons.reduce((sum, a) => sum + a.amount, 0);

  const isManualTransport = state.selectedZoneId === MANUAL_TRANSPORT_ID;
  const zoneObj = settings.transportZones.find(z => z.id === state.selectedZoneId);
  const transportZone = isManualTransport
    ? MANUAL_TRANSPORT_LABEL
    : (zoneObj?.name || MANUAL_TRANSPORT_LABEL);
  const transportZoneDisplay = isManualTransport
    ? t('booking.transportManual')
    : (zoneObj?.name || t('booking.transportManual'));
  const transportFee = isManualTransport ? 0 : (Number(zoneObj?.fee) || 0);

  const estimatedTotal = serviceSubtotal + addonsSubtotal + transportFee;
  const depositAmount = settings.depositAmount || 50;
  const balance = Math.max(0, estimatedTotal - depositAmount);

  return {
    service,
    serviceUnit,
    serviceSubtotal,
    addons,
    addonsSubtotal,
    isManualTransport,
    transportZone,
    transportZoneDisplay,
    transportFee,
    estimatedTotal,
    depositAmount,
    balance
  };
}

function updateSummary() {
  const snap = computeSelectionSnapshot();

  const pkgLabel = $('#sum-service-label');
  const pkgVal = $('#sum-service-val');
  if (pkgLabel) {
    pkgLabel.textContent = state.pax > 1
      ? `${snap.service.title} (${formatRM(snap.serviceUnit)} × ${state.pax})`
      : snap.service.title;
  }
  if (pkgVal) pkgVal.textContent = formatRM(snap.serviceSubtotal);

  const addonRow = $('#sum-addons-row');
  const addonLabel = $('#sum-addons-label');
  const addonVal = $('#sum-addons-val');
  if (addonRow) {
    addonRow.hidden = snap.addons.length === 0;
    if (addonLabel) addonLabel.textContent = snap.addons.map(a => a.title).join(', ');
    if (addonVal) addonVal.textContent = `+${formatRM(snap.addonsSubtotal)}`;
  }

  const transLabel = $('#sum-transport-label');
  const transVal = $('#sum-transport-val');
  if (transLabel) transLabel.textContent = t('booking.summaryTransport', { zone: snap.transportZoneDisplay });
  if (transVal) {
    transVal.textContent = snap.isManualTransport ? t('booking.transportManualShort') : formatRM(snap.transportFee);
  }

  const totalEl = $('#sum-total-val');
  const depositEl = $('#sum-deposit-val');
  const balanceEl = $('#sum-balance-val');
  if (totalEl) {
    totalEl.textContent = snap.isManualTransport
      ? `${formatRM(snap.estimatedTotal)}+`
      : formatRM(snap.estimatedTotal);
  }
  if (depositEl) depositEl.textContent = formatRM(snap.depositAmount);
  if (balanceEl) {
    balanceEl.textContent = snap.isManualTransport
      ? `${formatRM(snap.balance)}+`
      : formatRM(snap.balance);
  }

  const tc1 = $('#tc-item-1');
  if (tc1) {
    tc1.textContent = t('booking.tc1', { deposit: snap.depositAmount });
  }
}

/* ------------------------------------------------------------------ */
/* Form Submission & Dual WhatsApp Actions                             */
/* ------------------------------------------------------------------ */

function collectFormValues() {
  const snap = computeSelectionSnapshot();
  const readyByMin = state.selectedReadyBy ? hhmmToMinutes(state.selectedReadyBy) : NaN;
  const openOverride = state.selectedDate ? (settings.openDates?.[state.selectedDate] || null) : null;
  const win = Number.isFinite(readyByMin)
    ? computeBookingWindow(readyByMin, state.pax, settings, openOverride)
    : null;

  return {
    clientName: $('#booking-name')?.value.trim() || '',
    eventDate: state.selectedDate,
    eventType: $('#booking-event-type')?.value || EVENT_TYPES[0],
    phone: $('#booking-phone')?.value.trim() || '',
    fullAddress: $('#booking-address')?.value.trim() || '',
    eventStartTime: $('#booking-event-time')?.value || '',
    readyByTime: state.selectedReadyBy,
    startMin: win ? win.blockStartMin : null,
    endMin: win ? win.blockEndMin : null,
    pax: state.pax,
    skinType: formatSkinTypesSummary(),
    serviceTitle: snap.service.title,
    servicePrice: snap.service.price,
    addons: snap.addons.map(({ title, price }) => ({ title, price })),
    transportZone: snap.transportZone,
    transportZoneId: state.selectedZoneId,
    transportFee: snap.transportFee,
    estimatedTotal: snap.estimatedTotal,
    depositAmount: snap.depositAmount
  };
}

function showFormError(message) {
  const el = $('#booking-error');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideFormError() {
  const el = $('#booking-error');
  if (el) el.hidden = true;
}

function validateBookingForm(values) {
  if (!values.eventDate || !isEligibleBookingDate(values.eventDate, settings.leadTimeDays, settings.openDates)) {
    showFormError(t('booking.errDate', { days: settings.leadTimeDays }));
    $('#cal-days')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
  }

  if (!values.readyByTime || !Number.isFinite(values.startMin)) {
    showFormError(t('booking.errSlot'));
    $('#booking-slots')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
  }

  const requiredFields = [
    { id: '#booking-name', val: values.clientName, msg: t('booking.errName') },
    { id: '#booking-phone', val: values.phone, msg: t('booking.errPhone') },
    { id: '#booking-address', val: values.fullAddress, msg: t('booking.errAddress') },
    { id: '#booking-event-time', val: values.eventStartTime, msg: t('booking.errEventTime') }
  ];

  for (const field of requiredFields) {
    const input = $(field.id);
    if (!field.val || (field.id === '#booking-phone' && field.val.replace(/\D/g, '').length < 8)) {
      input?.classList.add('is-invalid');
      input?.focus();
      showFormError(field.msg);
      return false;
    }
  }

  const tcBox = $('#booking-tc');
  if (!tcBox?.checked) {
    tcBox?.focus();
    showFormError(t('booking.errTc'));
    return false;
  }

  return true;
}

async function handleBookingSubmit(event) {
  event.preventDefault();
  if (state.submitting) return;
  hideFormError();

  const values = collectFormValues();
  if (!validateBookingForm(values)) return;

  const submitBtn = $('#booking-submit');
  state.submitting = true;
  submitBtn.disabled = true;
  submitBtn.textContent = t('booking.submittingBtn');

  try {
    const latestDay = await fetchJsonNoStore(`${DATABASE_URL}/availability/${values.eventDate}.json`);
    const openOverride = settings.openDates?.[values.eventDate] || null;
    const freshOptions = getReadyBySlotOptions(latestDay, values.pax, settings, openOverride);
    const chosenSlot = freshOptions.find(o => o.readyByHHMM === values.readyByTime);
    if (!chosenSlot || !chosenSlot.available) {
      state.dayAvailability = latestDay;
      state.selectedReadyBy = '';
      renderTimeSlots();
      showFormError(t('booking.errSlotTaken'));
      return;
    }

    const record = {
      bookingCode: generateBookingCode(values.eventDate),
      clientName: values.clientName,
      eventDate: values.eventDate,
      eventType: values.eventType,
      phone: values.phone,
      fullAddress: values.fullAddress,
      eventStartTime: values.eventStartTime,
      readyByTime: values.readyByTime,
      startMin: values.startMin,
      endMin: values.endMin,
      pax: values.pax,
      skinType: values.skinType,
      serviceTitle: values.serviceTitle,
      servicePrice: values.servicePrice,
      addons: values.addons,
      transportZone: values.transportZone,
      transportFee: values.transportFee,
      estimatedTotal: values.estimatedTotal,
      depositAmount: values.depositAmount,
      depositPaid: 0,
      fullPaid: false,
      status: 'pending',
      source: 'website',
      createdAt: Date.now()
    };

    await postBookingToRTDB(record);
    lastCreatedBooking = record;
    showSuccessView(record);
  } catch (error) {
    console.error('Booking submit failed:', error);
    showFormError(t('booking.errSubmit'));
  } finally {
    state.submitting = false;
    submitBtn.disabled = false;
    submitBtn.textContent = t('booking.submitBtn');
  }
}

function updateSuccessViewContent(record) {
  const lang = getLang();
  $('#success-booking-code').textContent = record.bookingCode;
  $('#success-booking-summary').textContent =
    `${formatDateMY(record.eventDate, { fullMonth: true, lang })} · ${t('booking.stripTime')} ${formatTime12h(record.readyByTime)} · ${record.serviceTitle} (${record.pax} pax) · ${formatRM(record.estimatedTotal)}`;

  const noteEl = $('#success-booking-note');
  if (noteEl) {
    noteEl.textContent = t('booking.successNote', { deposit: record.depositAmount || settings.depositAmount });
  }

  const waBtn = $('#success-whatsapp-btn');
  const msg = buildClientWhatsAppMessage(record, { isQuestion: false, lang });
  waBtn.href = buildWhatsAppUrl(settings.whatsappNumber, msg);
}

function showSuccessView(record) {
  const formWrap = $('#booking-workspace');
  const successWrap = $('#booking-success');
  if (!formWrap || !successWrap) return;

  updateSuccessViewContent(record);
  formWrap.hidden = true;
  successWrap.hidden = false;
  successWrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function handleAskWhatsApp() {
  const values = collectFormValues();
  const msg = buildClientWhatsAppMessage(values, { isQuestion: true, lang: getLang() });
  const url = buildWhatsAppUrl(settings.whatsappNumber, msg);
  window.open(url, '_blank', 'noopener,noreferrer');
}

function resetBookingFlow() {
  const form = $('#booking-form');
  form?.reset();
  state.selectedDate = '';
  state.selectedReadyBy = '';
  state.dayAvailability = null;
  state.pax = 1;
  state.selectedAddonIndexes.clear();
  state.paxSkinTypes = [SKIN_TYPES[0]];
  lastCreatedBooking = null;

  populateStaticSelects();
  refreshLocalizedUI();
  hideFormError();

  $('#booking-success').hidden = true;
  $('#booking-workspace').hidden = false;
  $('#booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
