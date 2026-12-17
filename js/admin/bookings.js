/**
 * touchbytiha — Admin Bookings, Availability & Settings Module
 * Manages `/bookings`, `/availability`, and `/bookingSettings` in Firebase RTDB.
 *
 * Security: All user-supplied text is rendered with textContent, never innerHTML.
 */

import {
  ref,
  get,
  set,
  update,
  push
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js';
import { $, $$ } from '../utils/dom.js';
import { getLang, t } from '../utils/i18n.js';
import { applySiteDefaultTheme } from '../modules/theme.js';
import { getFirebase } from './firebase.js';
import { storeErrorMessage } from './store.js';
import { confirmAction, showToast, renderEmpty } from './ui.js';
import {
  DEFAULT_BOOKING_SETTINGS,
  DEFAULT_QUOTATION_TEMPLATE,
  QUOTATION_PLACEHOLDERS,
  EVENT_TYPES,
  SKIN_TYPES,
  MANUAL_TRANSPORT_ID,
  MANUAL_TRANSPORT_LABEL,
  OPEN_MIN,
  CLOSE_MIN,
  normalizeBookingSettings,
  parsePrice,
  formatRM,
  toDateISO,
  parseDateISO,
  isWeekendDate,
  formatDateMY,
  formatMonthYearMY,
  minutesToHHMM,
  hhmmToMinutes,
  formatTime12h,
  computeBookingWindow,
  rangesOverlap,
  getDaySlots,
  getReadyBySlotOptions,
  hasBookingConflict,
  generateBookingCode,
  buildWhatsAppUrl,
  buildQuotationWhatsAppMessage
} from '../utils/booking-core.js';

const STATUS_META = {
  pending:   { label: 'Pending',   cls: 'badge-pending' },
  confirmed: { label: 'Confirmed', cls: 'badge-confirmed' },
  completed: { label: 'Completed', cls: 'badge-completed' },
  cancelled: { label: 'Cancelled', cls: 'badge-cancelled' }
};

let bookings = [];
let availability = {};
let settings = normalizeBookingSettings(DEFAULT_BOOKING_SETTINGS);
let activeFilter = 'all';
let activeBookingId = null;
let draftZones = [];
let selectedMonth = toDateISO(new Date()).slice(0, 7); // YYYY-MM
let filterByMonth = false;
const initNow = new Date();
let calYear = initNow.getFullYear();
let calMonth = initNow.getMonth(); // 0..11, clamped to current month & onward
let calSelectedDate = '';
let calCollapsed = false;

const SAMPLE_BOOKING = {
  bookingCode: 'TBT-20261226-AB2C',
  clientName: 'Nurul Aina',
  eventDate: '2026-12-26',
  eventType: 'Nikah',
  phone: '011-1234 5678',
  fullAddress: 'Ipoh, Perak',
  eventStartTime: '10:00',
  readyByTime: '09:00',
  startMin: 390,
  pax: 2,
  skinType: '1 Normal, 1 Oily',
  serviceTitle: 'Bridal',
  servicePrice: 'RM200',
  addons: [{ title: 'Fake Eyelashes', price: '+RM5' }],
  transportZone: 'Ipoh',
  transportFee: 30,
  estimatedTotal: 435,
  depositAmount: 50
};

let deps = {
  getServices: () => [],
  setStatus: () => {}
};

/* ------------------------------------------------------------------ */
/* Public init & data loading                                          */
/* ------------------------------------------------------------------ */

export function initBookingsModule(options = {}) {
  deps = { ...deps, ...options };
  bindMonthBar();
  bindHistoryDialog();
  bindAdminCalendar();
  bindFilterPills();
  bindDetailDialog();
  bindManualDialog();
  bindScheduleForm();
  bindOpenDateForm();
  bindQuotationForm();
  bindThemeSettingsForm();
  bindSettingsForm();
}

/**
 * Load `/bookings`, `/availability`, and `/bookingSettings` in parallel.
 */
export async function loadBookingsData() {
  const { db } = getFirebase();
  const [bookingsSnap, availSnap, settingsSnap] = await Promise.all([
    get(ref(db, 'bookings')),
    get(ref(db, 'availability')),
    get(ref(db, 'bookingSettings'))
  ]);

  const rawBookings = bookingsSnap.val() || {};
  bookings = Object.entries(rawBookings)
    .filter(([, val]) => val && typeof val === 'object')
    .map(([id, val]) => ({ id, ...val }));

  availability = availSnap.val() || {};
  settings = normalizeBookingSettings(settingsSnap.val());
  draftZones = settings.transportZones.map(z => ({ ...z }));

  // Sync admin & cached public default themes from Firebase
  applySiteDefaultTheme(settings.defaultPublicTheme, { scope: 'public' });
  applySiteDefaultTheme(settings.defaultAdminTheme, { scope: 'admin' });

  renderDashboard();
  renderSchedulePanel();
  renderOpenDatesList();
  renderQuotationPanel();
  renderThemeSettingsPanel();
  renderSettingsPanel();
}

export function getBookingSettingsState() {
  return settings;
}

export function refreshBookingsUI() {
  renderDashboard();
  renderSchedulePanel();
  renderOpenDatesList();
  if ($('#monthly-history-dialog')?.open) {
    renderMonthlyHistoryDialog();
  }
  if (activeBookingId && $('#booking-detail-dialog')?.open) {
    openBookingDetail(activeBookingId);
  }
}

/* ------------------------------------------------------------------ */
/* KPIs & Bookings List                                                */
/* ------------------------------------------------------------------ */

function sortBookingsByDate(list) {
  return [...list].sort((a, b) => {
    const dateCmp = String(a.eventDate || '9999-99-99').localeCompare(String(b.eventDate || '9999-99-99'));
    if (dateCmp !== 0) return dateCmp;
    return (Number(a.startMin) || 0) - (Number(b.startMin) || 0);
  });
}

function formatMonthKeyLabel(monthKey, lang) {
  const [y, m] = String(monthKey || '').split('-').map(Number);
  if (!y || !m) return monthKey;
  return formatMonthYearMY(y, m - 1, lang);
}

function shiftSelectedMonth(delta) {
  const [y, m] = selectedMonth.split('-').map(Number);
  const d = new Date(y, (m - 1) + delta, 1, 12, 0, 0, 0);
  selectedMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  renderDashboard();
}

function bindMonthBar() {
  $('#month-prev')?.addEventListener('click', () => shiftSelectedMonth(-1));
  $('#month-next')?.addEventListener('click', () => shiftSelectedMonth(1));
  $('#toggle-month-filter')?.addEventListener('click', () => {
    filterByMonth = !filterByMonth;
    renderDashboard();
  });
  $('#open-monthly-history')?.addEventListener('click', () => {
    renderMonthlyHistoryDialog();
    $('#monthly-history-dialog')?.showModal();
  });
}

function bindHistoryDialog() {
  const dialog = $('#monthly-history-dialog');
  if (!dialog) return;
  $('#monthly-history-close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function renderMonthlyHistoryDialog() {
  const list = $('#list-monthly-history');
  if (!list) return;
  list.textContent = '';

  const lang = getLang();
  const byMonth = new Map();
  let allJobs = 0;
  let allPax = 0;
  let allDeposits = 0;
  let allSales = 0;

  for (const b of bookings) {
    const isCounted = b.status === 'confirmed' || b.status === 'completed';
    if (!isCounted || !b.eventDate) continue;

    const monthKey = String(b.eventDate).slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(monthKey)) continue;

    if (!byMonth.has(monthKey)) {
      byMonth.set(monthKey, { monthKey, jobs: 0, completedPax: 0, deposits: 0, sales: 0 });
    }
    const bucket = byMonth.get(monthKey);
    const dep = Number(b.depositPaid) || 0;
    const total = Number(b.estimatedTotal) || 0;
    const completedPax = b.status === 'completed' ? (Number(b.pax) || 1) : 0;

    bucket.jobs += 1;
    bucket.completedPax += completedPax;
    bucket.deposits += dep;
    bucket.sales += total;

    allJobs += 1;
    allPax += completedPax;
    allDeposits += dep;
    allSales += total;
  }

  $('#history-total-jobs').textContent = String(allJobs);
  $('#history-total-pax').textContent = String(allPax);
  $('#history-total-deposits').textContent = formatRM(allDeposits);
  $('#history-total-sales').textContent = formatRM(allSales);

  const months = Array.from(byMonth.values()).sort((a, b) => b.monthKey.localeCompare(a.monthKey));
  if (!months.length) {
    renderEmpty(list, t('admin.history.empty'));
    return;
  }

  months.forEach(item => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `history-row-btn${item.monthKey === selectedMonth ? ' is-current' : ''}`;
    btn.addEventListener('click', () => {
      selectedMonth = item.monthKey;
      filterByMonth = true;
      renderDashboard();
      $('#monthly-history-dialog')?.close();
    });

    const left = document.createElement('div');
    left.className = 'history-row-left';

    const title = document.createElement('span');
    title.className = 'history-row-month';
    title.textContent = formatMonthKeyLabel(item.monthKey, lang);

    const meta = document.createElement('span');
    meta.className = 'history-row-meta';
    meta.textContent = t('admin.history.rowMeta', {
      jobs: item.jobs,
      pax: item.completedPax,
      deposits: formatRM(item.deposits)
    });

    left.append(title, meta);

    const sales = document.createElement('strong');
    sales.className = 'history-row-sales';
    sales.textContent = formatRM(item.sales);

    btn.append(left, sales);
    li.appendChild(btn);
    list.appendChild(li);
  });
}

function renderDashboard() {
  renderMonthBar();
  renderKPIs();
  renderAdminCalendar();
  renderFilterCounts();
  renderBookingList();
}

function renderMonthBar() {
  const label = $('#month-label');
  if (label) label.textContent = formatMonthKeyLabel(selectedMonth, getLang());

  const toggleBtn = $('#toggle-month-filter');
  if (toggleBtn) {
    toggleBtn.classList.toggle('is-active', filterByMonth);
    toggleBtn.setAttribute('aria-pressed', String(filterByMonth));
    toggleBtn.textContent = filterByMonth ? t('admin.month.onlyThisMonth') : t('admin.month.allDates');
  }
}

function renderKPIs() {
  const todayISO = toDateISO(new Date());

  let pendingCount = 0;
  let upcomingJobsCount = 0;
  let monthCompletedPax = 0;
  let monthDepositSum = 0;
  let monthRevenueSum = 0;

  for (const b of bookings) {
    if (b.status === 'pending') {
      pendingCount += 1;
    }

    const isConfirmedOrCompleted = b.status === 'confirmed' || b.status === 'completed';

    // Count all upcoming Confirmed bookings from today onwards
    if (b.status === 'confirmed' && String(b.eventDate || '') >= todayISO) {
      upcomingJobsCount += 1;
    }

    if (String(b.eventDate || '').startsWith(selectedMonth)) {
      if (b.status === 'completed') {
        monthCompletedPax += Number(b.pax) || 1;
      }
      if (isConfirmedOrCompleted) {
        monthDepositSum += Number(b.depositPaid) || 0;
        monthRevenueSum += Number(b.estimatedTotal) || 0;
      }
    }
  }

  const kpiPending = $('#kpi-pending');
  const kpiWeek = $('#kpi-week');
  const kpiPax = $('#kpi-pax');
  const kpiDeposit = $('#kpi-deposit');
  const kpiRevenue = $('#kpi-revenue');

  if (kpiPending) kpiPending.textContent = String(pendingCount);
  if (kpiWeek) kpiWeek.textContent = String(upcomingJobsCount);
  if (kpiPax) kpiPax.textContent = String(monthCompletedPax);
  if (kpiDeposit) kpiDeposit.textContent = formatRM(monthDepositSum);
  if (kpiRevenue) kpiRevenue.textContent = formatRM(monthRevenueSum);

  // Subtle tab badge count for pending items
  const pendingTabBadge = $('#tab-pending-count');
  if (pendingTabBadge) {
    pendingTabBadge.textContent = pendingCount ? String(pendingCount) : '';
    pendingTabBadge.hidden = pendingCount === 0;
  }
}

/* ------------------------------------------------------------------ */
/* Admin Interactive Booking Calendar (Current Month & Onward)         */
/* ------------------------------------------------------------------ */

function bindAdminCalendar() {
  $('#admin-cal-toggle')?.addEventListener('click', () => {
    calCollapsed = !calCollapsed;
    syncAdminCalendarCollapse();
  });

  $('#admin-cal-prev')?.addEventListener('click', () => shiftAdminCalendar(-1));
  $('#admin-cal-next')?.addEventListener('click', () => shiftAdminCalendar(1));

  $('#admin-cal-add-btn')?.addEventListener('click', () => {
    openManualBookingModal(calSelectedDate || undefined);
  });
}

function syncAdminCalendarCollapse() {
  const toggleBtn = $('#admin-cal-toggle');
  const body = $('#admin-cal-body');
  const nav = $('#admin-cal-nav');
  if (body) body.hidden = calCollapsed;
  if (nav) nav.hidden = calCollapsed;
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-expanded', String(!calCollapsed));
    toggleBtn.textContent = calCollapsed ? t('admin.cal.show') : t('admin.cal.hide');
  }
}

function shiftAdminCalendar(delta) {
  const now = new Date();
  const minMonth = new Date(now.getFullYear(), now.getMonth(), 1, 12, 0, 0, 0);
  const maxMonth = new Date(now.getFullYear(), now.getMonth() + 18, 1, 12, 0, 0, 0);
  const next = new Date(calYear, calMonth + delta, 1, 12, 0, 0, 0);
  if (next < minMonth || next > maxMonth) return;

  calYear = next.getFullYear();
  calMonth = next.getMonth();
  renderAdminCalendar();
}

function indexUpcomingBookingsByDate() {
  const map = new Map();
  for (const b of bookings) {
    if (!b.eventDate || b.status === 'cancelled') continue;
    if (!map.has(b.eventDate)) map.set(b.eventDate, []);
    map.get(b.eventDate).push(b);
  }
  for (const list of map.values()) {
    list.sort((a, b) => (Number(a.startMin) || 0) - (Number(b.startMin) || 0));
  }
  return map;
}

function renderAdminCalendar() {
  const monthLabel = $('#admin-cal-month');
  const grid = $('#admin-cal-days');
  const prevBtn = $('#admin-cal-prev');
  if (!monthLabel || !grid) return;

  syncAdminCalendarCollapse();

  const lang = getLang();
  const now = new Date();
  const todayISO = toDateISO(now);
  monthLabel.textContent = formatMonthYearMY(calYear, calMonth, lang);

  if (prevBtn) {
    prevBtn.disabled = calYear === now.getFullYear() && calMonth === now.getMonth();
  }

  const byDate = indexUpcomingBookingsByDate();

  // Auto-select nearest upcoming booked date on first load if nothing selected yet
  if (!calSelectedDate) {
    const upcomingBookedDates = Array.from(byDate.keys())
      .filter(d => d >= todayISO)
      .sort();
    if (upcomingBookedDates.length) {
      calSelectedDate = upcomingBookedDates[0];
    }
  }

  grid.textContent = '';

  const firstOfMonth = new Date(calYear, calMonth, 1, 12, 0, 0, 0);
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();

  for (let i = 0; i < startOffset; i++) {
    const spacer = document.createElement('span');
    spacer.setAttribute('aria-hidden', 'true');
    grid.appendChild(spacer);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateObj = new Date(calYear, calMonth, day, 12, 0, 0, 0);
    const iso = toDateISO(dateObj);
    const isPast = iso < todayISO;
    const isToday = iso === todayISO;
    const weekend = isWeekendDate(iso);
    const isExtraOpen = Boolean(settings.openDates?.[iso]) && !isPast;
    const dayAvail = availability?.[iso];
    const isBlockedFull = Boolean(dayAvail?.blockedFullDay);
    const dayBookings = byDate.get(iso) || [];

    const hasConfirmed = dayBookings.some(b => b.status === 'confirmed' || b.status === 'completed');
    const hasPending = dayBookings.some(b => b.status === 'pending');
    const hasConflict = dayBookings.some(b => hasBookingConflict(b, bookings, availability));
    const isSelected = iso === calSelectedDate && !isPast;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'acal-day';
    if (isExtraOpen) btn.classList.add('is-extra-open');
    else if (weekend) btn.classList.add('is-weekend');
    if (isToday) btn.classList.add('is-today');
    if (isBlockedFull) btn.classList.add('is-blocked');
    if (hasConflict && !isPast) btn.classList.add('is-has-conflict');
    if (isSelected) btn.classList.add('is-selected');

    btn.disabled = isPast;
    btn.setAttribute('aria-label', formatDateMY(iso, { fullMonth: true, lang }));
    btn.setAttribute('aria-pressed', String(isSelected));

    const num = document.createElement('span');
    num.className = 'acal-num';
    num.textContent = String(day);
    btn.appendChild(num);

    const dots = document.createElement('span');
    dots.className = 'acal-dots';
    dots.setAttribute('aria-hidden', 'true');

    if (!isPast) {
      if (hasConfirmed) {
        const dot = document.createElement('span');
        dot.className = 'acal-dot dot-confirmed';
        dots.appendChild(dot);
      }
      if (hasConflict) {
        const dot = document.createElement('span');
        dot.className = 'acal-dot dot-conflict';
        dots.appendChild(dot);
      } else if (hasPending) {
        const dot = document.createElement('span');
        dot.className = 'acal-dot dot-pending';
        dots.appendChild(dot);
      }
      if (isBlockedFull) {
        const dot = document.createElement('span');
        dot.className = 'acal-dot dot-blocked';
        dots.appendChild(dot);
      }
    }

    btn.appendChild(dots);

    if (!isPast) {
      btn.addEventListener('click', () => {
        calSelectedDate = iso;
        renderAdminCalendar();
        revealAdminDayPanel();
      });
    }

    grid.appendChild(btn);
  }

  renderAdminCalendarDayPanel(byDate, todayISO);
}

function revealAdminDayPanel() {
  const panel = $('#admin-cal-day-panel');
  if (!panel) return;

  panel.classList.remove('is-updated');
  // Restart subtle highlight pulse so the eye catches the updated day
  void panel.offsetWidth;
  panel.classList.add('is-updated');

  const rect = panel.getBoundingClientRect();
  const fullyVisible = rect.top >= 72 && rect.bottom <= window.innerHeight - 16;
  if (!fullyVisible) {
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function renderAdminCalendarDayPanel(byDate, todayISO) {
  const hint = $('#admin-cal-hint');
  const content = $('#admin-cal-day-content');
  if (!hint || !content) return;

  if (!calSelectedDate || calSelectedDate < todayISO) {
    hint.hidden = false;
    content.hidden = true;
    return;
  }

  hint.hidden = true;
  content.hidden = false;

  const lang = getLang();
  const dayBookings = byDate.get(calSelectedDate) || [];
  const totalPax = dayBookings.reduce((sum, b) => sum + (Number(b.pax) || 1), 0);

  $('#admin-cal-day-title').textContent = formatDateMY(calSelectedDate, { fullMonth: true, lang });
  $('#admin-cal-day-meta').textContent = dayBookings.length
    ? t('admin.cal.daySummary', { jobs: dayBookings.length, pax: totalPax })
    : t('admin.cal.noBookings');

  const noticesWrap = $('#admin-cal-day-notices');
  noticesWrap.textContent = '';

  const dayAvail = availability?.[calSelectedDate];
  if (dayAvail?.blockedFullDay) {
    const pill = document.createElement('span');
    pill.className = 'acal-notice-pill';
    pill.textContent = t('admin.cal.blockedFullDay');
    noticesWrap.appendChild(pill);
  }

  const openEntry = settings.openDates?.[calSelectedDate];
  if (openEntry) {
    const pill = document.createElement('span');
    pill.className = 'acal-notice-pill is-open';
    const hours = `${formatTime12h(openEntry.startMin)} – ${formatTime12h(openEntry.endMin)}`;
    pill.textContent = t('admin.cal.extraOpen', { hours });
    noticesWrap.appendChild(pill);
  }

  const list = $('#admin-cal-day-list');
  list.textContent = '';

  dayBookings.forEach(booking => {
    const li = document.createElement('li');
    const conflict = hasBookingConflict(booking, bookings, availability);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `acal-booking-btn${conflict ? ' has-conflict' : ''}`;
    btn.addEventListener('click', () => openBookingDetail(booking.id));

    const info = document.createElement('div');
    info.className = 'acal-booking-info';

    const name = document.createElement('span');
    name.className = 'acal-booking-name';
    name.textContent = booking.clientName || 'Client';

    const sub = document.createElement('span');
    sub.className = 'acal-booking-sub';
    const paxCount = Number(booking.pax) || 1;
    sub.textContent = `${t('admin.bookings.readyBy')} ${formatTime12h(booking.readyByTime)} · ${booking.serviceTitle || 'Package'} · ${paxCount} pax`;

    info.append(name, sub);

    const badges = document.createElement('div');
    badges.className = 'acal-booking-badges';
    if (conflict) {
      const cBadge = document.createElement('span');
      cBadge.className = 'badge badge-conflict';
      cBadge.textContent = t('admin.bookings.conflictBadge');
      badges.appendChild(cBadge);
    }
    const meta = STATUS_META[booking.status] || { label: booking.status, cls: 'badge-muted' };
    const sBadge = document.createElement('span');
    sBadge.className = `badge ${meta.cls}`;
    sBadge.textContent = t(`admin.filter.${booking.status}`) || meta.label;
    badges.appendChild(sBadge);

    btn.append(info, badges);
    li.appendChild(btn);
    list.appendChild(li);
  });
}

function getScopedBookings() {
  return filterByMonth
    ? bookings.filter(b => String(b.eventDate || '').startsWith(selectedMonth))
    : bookings;
}

function renderFilterCounts() {
  const scoped = getScopedBookings();
  const counts = { all: scoped.length, pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
  for (const b of scoped) {
    if (counts[b.status] !== undefined) counts[b.status] += 1;
  }

  $$('.filter-pill').forEach(btn => {
    const key = btn.dataset.filter;
    const countEl = $('.pill-count', btn);
    if (countEl && counts[key] !== undefined) {
      countEl.textContent = String(counts[key]);
    }
  });
}

function bindFilterPills() {
  $$('.filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter || 'all';
      $$('.filter-pill').forEach(pill => {
        const active = pill.dataset.filter === activeFilter;
        pill.classList.toggle('is-active', active);
        pill.setAttribute('aria-pressed', String(active));
      });
      renderBookingList();
    });
  });

  const addBtn = $('#add-manual-booking');
  if (addBtn) {
    addBtn.addEventListener('click', () => openManualBookingModal());
  }

  const refreshBtn = $('#refresh-bookings');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', async () => {
      refreshBtn.disabled = true;
      deps.setStatus('Refreshing…');
      try {
        await loadBookingsData();
        showToast(t('admin.bookings.refreshed'), { duration: 3000 });
      } catch (error) {
        console.error(error);
        showToast(storeErrorMessage(error), { duration: 6000 });
      } finally {
        refreshBtn.disabled = false;
        deps.setStatus('');
      }
    });
  }
}

function renderBookingList() {
  const list = $('#list-bookings');
  if (!list) return;
  list.textContent = '';

  const scoped = getScopedBookings();
  const filtered = sortBookingsByDate(
    activeFilter === 'all'
      ? scoped
      : scoped.filter(b => b.status === activeFilter)
  );

  if (!filtered.length) {
    const emptyText = activeFilter === 'all'
      ? t('admin.bookings.emptyAll')
      : t('admin.bookings.emptyFiltered', { status: t(`admin.filter.${activeFilter}`) });
    renderEmpty(list, emptyText);
    return;
  }

  filtered.forEach(booking => {
    const conflict = hasBookingConflict(booking, bookings, availability);
    list.appendChild(createBookingRow(booking, conflict));
  });
}

function createBookingRow(booking, conflict) {
  const statusKey = booking.status || 'pending';
  const li = document.createElement('li');
  li.className = `booking-card is-${statusKey}${conflict ? ' has-conflict' : ''}`;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'booking-card-btn';
  btn.addEventListener('click', () => openBookingDetail(booking.id));

  // Top row: Name + Status Badges
  const top = document.createElement('div');
  top.className = 'booking-card-top';

  const titleGroup = document.createElement('div');
  titleGroup.className = 'booking-card-title-group';

  const nameEl = document.createElement('span');
  nameEl.className = 'booking-card-name';
  nameEl.textContent = booking.clientName || 'Tanpa Nama';
  titleGroup.appendChild(nameEl);

  const codeEl = document.createElement('span');
  codeEl.className = 'booking-card-code';
  codeEl.textContent = booking.bookingCode || '';
  titleGroup.appendChild(codeEl);

  const badges = document.createElement('div');
  badges.className = 'booking-card-badges';

  if (conflict) {
    const conflictBadge = document.createElement('span');
    conflictBadge.className = 'badge badge-conflict';
    conflictBadge.textContent = t('admin.bookings.conflictBadge');
    badges.appendChild(conflictBadge);
  }

  const meta = STATUS_META[booking.status] || { label: booking.status || 'Pending', cls: 'badge-muted' };
  const statusBadge = document.createElement('span');
  statusBadge.className = `badge ${meta.cls}`;
  statusBadge.textContent = t(`admin.filter.${booking.status}`) || meta.label;
  badges.appendChild(statusBadge);

  top.append(titleGroup, badges);

  // Middle row: Date, readyBy, service, pax
  const details = document.createElement('div');
  details.className = 'booking-card-meta';

  const lang = getLang();
  const dateLine = document.createElement('span');
  dateLine.className = 'booking-date-chip';
  dateLine.textContent = `${formatDateMY(booking.eventDate, { lang })} · ${t('admin.bookings.readyBy')} ${formatTime12h(booking.readyByTime)}`;

  const pkgLine = document.createElement('span');
  const paxText = `${Number(booking.pax) || 1} pax`;
  pkgLine.textContent = `${booking.serviceTitle || 'Package'} (${booking.eventType || 'Event'}) · ${paxText}`;

  details.append(dateLine, pkgLine);

  // Bottom row: Total, Deposit status, source
  const bottom = document.createElement('div');
  bottom.className = 'booking-card-foot';

  const priceWrap = document.createElement('span');
  priceWrap.className = 'booking-card-price';
  priceWrap.textContent = formatRM(booking.estimatedTotal);

  const payMeta = document.createElement('span');
  payMeta.className = 'booking-card-pay';
  if (booking.fullPaid) {
    payMeta.textContent = t('admin.bookings.paidFull');
  } else if (Number(booking.depositPaid) > 0) {
    payMeta.textContent = t('admin.bookings.paidDeposit', { amount: formatRM(booking.depositPaid) });
  } else {
    payMeta.textContent = booking.source === 'manual' ? t('admin.bookings.unpaidManual') : t('admin.bookings.unpaidWeb');
  }

  bottom.append(priceWrap, payMeta);

  btn.append(top, details, bottom);
  li.appendChild(btn);
  return li;
}

/* ------------------------------------------------------------------ */
/* Booking Detail Modal                                                */
/* ------------------------------------------------------------------ */

function bindDetailDialog() {
  const dialog = $('#booking-detail-dialog');
  if (!dialog) return;

  $('#booking-detail-close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  $('#detail-save-price')?.addEventListener('click', handleSavePrice);
  $('#detail-whatsapp-btn')?.addEventListener('click', handleSendQuotation);
  $('#detail-confirm-btn')?.addEventListener('click', handleConfirmBooking);
  $('#detail-complete-btn')?.addEventListener('click', handleCompleteBooking);
  $('#detail-cancel-btn')?.addEventListener('click', handleCancelBooking);
  $('#detail-save-status')?.addEventListener('click', handleChangeStatus);
  $('#detail-delete-btn')?.addEventListener('click', handleDeleteBooking);
}

function getActiveBooking() {
  return bookings.find(b => b.id === activeBookingId) || null;
}

function openBookingDetail(bookingId) {
  const booking = bookings.find(b => b.id === bookingId);
  if (!booking) return;
  activeBookingId = bookingId;

  const dialog = $('#booking-detail-dialog');
  const conflict = hasBookingConflict(booking, bookings, availability);
  const statusInfo = STATUS_META[booking.status] || { label: booking.status, cls: 'badge-muted' };

  $('#detail-title').textContent = booking.clientName || 'Maklumat Tempahan';
  $('#detail-code').textContent = booking.bookingCode || booking.id;

  const statusBadge = $('#detail-status-badge');
  statusBadge.textContent = statusInfo.label;
  statusBadge.className = `badge ${statusInfo.cls}`;

  const conflictBanner = $('#detail-conflict-banner');
  conflictBanner.hidden = !conflict;

  // Populate structured detail grid safely with textContent
  const grid = $('#detail-info-grid');
  grid.textContent = '';

  const lang = getLang();
  const addonsList = Array.isArray(booking.addons) && booking.addons.length
    ? booking.addons.map(a => `${a.title} (${a.price})`).join(', ')
    : t('admin.detail.none');

  const startStr = Number.isFinite(Number(booking.startMin)) ? formatTime12h(Number(booking.startMin)) : '—';
  const endStr = Number.isFinite(Number(booking.endMin)) ? formatTime12h(Number(booking.endMin)) : '—';

  const rows = [
    [t('admin.detail.date'), formatDateMY(booking.eventDate, { fullMonth: true, lang })],
    [t('admin.detail.event'), booking.eventType || '—'],
    [t('admin.detail.phone'), booking.phone || '—'],
    [t('admin.detail.address'), booking.fullAddress || '—'],
    [t('admin.detail.eventTime'), booking.eventStartTime ? formatTime12h(booking.eventStartTime) : '—'],
    [t('admin.detail.readyBy'), `${formatTime12h(booking.readyByTime)} (${t('admin.detail.startApprox', { time: startStr })})`],
    [t('admin.detail.lockedWindow'), `${startStr} – ${endStr}`],
    [t('admin.detail.paxSkin'), `${Number(booking.pax) || 1} pax · ${booking.skinType || '—'}`],
    [t('admin.detail.package'), `${booking.serviceTitle || '—'} (${booking.servicePrice || '—'})`],
    [t('admin.detail.addons'), addonsList],
    [t('admin.detail.transportZone'), booking.transportZone || '—'],
    [t('admin.detail.sourcePayment'), `${booking.source === 'manual' ? 'Manual' : 'Website'} · Deposit ${formatRM(booking.depositPaid || 0)} / ${formatRM(booking.depositAmount || settings.depositAmount)}${booking.fullPaid ? ` · ${t('admin.detail.paidInFullTag')}` : ''}`]
  ];

  rows.forEach(([label, value]) => {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    grid.append(dt, dd);
  });

  // Editable transport fee & estimated total
  const feeInput = $('#detail-transport-fee');
  const totalInput = $('#detail-estimated-total');
  feeInput.value = String(Number(booking.transportFee) || 0);
  totalInput.value = String(Number(booking.estimatedTotal) || 0);

  // Auto-adjust total when admin changes transport fee
  feeInput.oninput = () => {
    const oldFee = Number(booking.transportFee) || 0;
    const newFee = Math.max(0, Number(feeInput.value) || 0);
    const baseWithoutFee = Math.max(0, (Number(booking.estimatedTotal) || 0) - oldFee);
    totalInput.value = String(baseWithoutFee + newFee);
    syncBalancePreview();
  };
  totalInput.oninput = syncBalancePreview;
  syncBalancePreview();

  // Button visibility / states by current status
  const confirmBtn = $('#detail-confirm-btn');
  const completeBtn = $('#detail-complete-btn');
  const cancelBtn = $('#detail-cancel-btn');

  confirmBtn.hidden = booking.status === 'confirmed' || booking.status === 'completed';
  completeBtn.hidden = booking.status !== 'confirmed';
  cancelBtn.hidden = booking.status === 'cancelled';

  const statusSelect = $('#detail-status-select');
  if (statusSelect) {
    statusSelect.value = booking.status || 'pending';
  }

  if (!dialog.open) dialog.showModal();
}

function syncBalancePreview() {
  const booking = getActiveBooking();
  if (!booking) return;
  const total = Math.max(0, Number($('#detail-estimated-total').value) || 0);
  const deposit = Number(booking.depositAmount) || settings.depositAmount || 50;
  const balance = Math.max(0, total - deposit);
  $('#detail-balance-preview').textContent = t('admin.detail.balancePreview', {
    deposit: formatRM(deposit),
    balance: formatRM(balance)
  });
}

async function handleSavePrice() {
  const booking = getActiveBooking();
  if (!booking) return;

  const transportFee = Math.max(0, Number($('#detail-transport-fee').value) || 0);
  const estimatedTotal = Math.max(0, Number($('#detail-estimated-total').value) || 0);

  const btn = $('#detail-save-price');
  btn.disabled = true;
  deps.setStatus('Menyimpan harga…');

  try {
    const { db } = getFirebase();
    await update(ref(db, `bookings/${booking.id}`), { transportFee, estimatedTotal });
    booking.transportFee = transportFee;
    booking.estimatedTotal = estimatedTotal;
    renderDashboard();
    openBookingDetail(booking.id);
    showToast(t('admin.detail.priceSaved'), { duration: 4000 });
  } catch (error) {
    console.error(error);
    showToast(storeErrorMessage(error), { duration: 8000 });
  } finally {
    btn.disabled = false;
    deps.setStatus('');
  }
}

function handleSendQuotation() {
  const booking = getActiveBooking();
  if (!booking) return;

  // Use the latest values in the inputs in case Tiha adjusted price right before sending
  const previewBooking = {
    ...booking,
    transportFee: Math.max(0, Number($('#detail-transport-fee').value) || 0),
    estimatedTotal: Math.max(0, Number($('#detail-estimated-total').value) || 0)
  };

  const msg = buildQuotationWhatsAppMessage(previewBooking, settings);
  const url = buildWhatsAppUrl(booking.phone || settings.whatsappNumber, msg);
  window.open(url, '_blank', 'noopener,noreferrer');
}

async function handleConfirmBooking() {
  const booking = getActiveBooking();
  if (!booking) return;

  const conflict = hasBookingConflict(booking, bookings, availability);
  if (conflict) {
    const proceed = await confirmAction({
      title: t('admin.detail.conflictConfirmTitle'),
      message: t('admin.detail.conflictConfirmMsg', {
        date: formatDateMY(booking.eventDate, { lang: getLang() }),
        start: formatTime12h(booking.startMin),
        end: formatTime12h(booking.endMin)
      }),
      confirmLabel: t('admin.detail.conflictConfirmBtn'),
      danger: true
    });
    if (!proceed) return;
  }

  const transportFee = Math.max(0, Number($('#detail-transport-fee').value) || 0);
  const estimatedTotal = Math.max(0, Number($('#detail-estimated-total').value) || 0);
  const depositAmount = Number(booking.depositAmount) || settings.depositAmount || 50;

  const btn = $('#detail-confirm-btn');
  btn.disabled = true;
  deps.setStatus('Mengunci slot…');

  try {
    const { db } = getFirebase();
    const slotRecord = {
      startMin: Number(booking.startMin),
      endMin: Number(booking.endMin),
      type: 'booking'
    };

    const updates = {
      [`bookings/${booking.id}/status`]: 'confirmed',
      [`bookings/${booking.id}/depositPaid`]: depositAmount,
      [`bookings/${booking.id}/transportFee`]: transportFee,
      [`bookings/${booking.id}/estimatedTotal`]: estimatedTotal,
      [`availability/${booking.eventDate}/slots/${booking.id}`]: slotRecord
    };

    await update(ref(db), updates);

    // Update local state
    booking.status = 'confirmed';
    booking.depositPaid = depositAmount;
    booking.transportFee = transportFee;
    booking.estimatedTotal = estimatedTotal;
    if (!availability[booking.eventDate]) availability[booking.eventDate] = {};
    if (!availability[booking.eventDate].slots) availability[booking.eventDate].slots = {};
    availability[booking.eventDate].slots[booking.id] = slotRecord;

    renderDashboard();
    renderSchedulePanel();
    $('#booking-detail-dialog').close();
    showToast(t('admin.detail.slotConfirmed', { name: booking.clientName }), { duration: 5000 });
  } catch (error) {
    console.error(error);
    showToast(storeErrorMessage(error), { duration: 8000 });
  } finally {
    btn.disabled = false;
    deps.setStatus('');
  }
}

async function handleCompleteBooking() {
  const booking = getActiveBooking();
  if (!booking) return;

  const btn = $('#detail-complete-btn');
  btn.disabled = true;
  deps.setStatus('Mengemaskini…');

  try {
    const { db } = getFirebase();
    const depositAmount = Number(booking.depositAmount) || settings.depositAmount || 50;
    const depositPaid = Math.max(Number(booking.depositPaid) || 0, depositAmount);

    await update(ref(db, `bookings/${booking.id}`), {
      status: 'completed',
      fullPaid: true,
      depositPaid
    });

    booking.status = 'completed';
    booking.fullPaid = true;
    booking.depositPaid = depositPaid;

    renderDashboard();
    $('#booking-detail-dialog').close();
    showToast(t('admin.detail.markedCompleted', { name: booking.clientName }), { duration: 4000 });
  } catch (error) {
    console.error(error);
    showToast(storeErrorMessage(error), { duration: 8000 });
  } finally {
    btn.disabled = false;
    deps.setStatus('');
  }
}

async function handleCancelBooking() {
  const booking = getActiveBooking();
  if (!booking) return;

  const okay = await confirmAction({
    title: t('admin.detail.cancelConfirmTitle'),
    message: booking.status === 'confirmed'
      ? t('admin.detail.cancelConfirmLocked', { name: booking.clientName, date: formatDateMY(booking.eventDate, { lang: getLang() }) })
      : t('admin.detail.cancelConfirmPending', { name: booking.clientName }),
    confirmLabel: t('admin.detail.cancelConfirmBtn'),
    danger: true
  });
  if (!okay) return;

  const btn = $('#detail-cancel-btn');
  btn.disabled = true;
  deps.setStatus('Membatalkan…');

  try {
    const { db } = getFirebase();
    const updates = {
      [`bookings/${booking.id}/status`]: 'cancelled',
      [`availability/${booking.eventDate}/slots/${booking.id}`]: null
    };
    await update(ref(db), updates);

    booking.status = 'cancelled';
    if (availability[booking.eventDate]?.slots) {
      delete availability[booking.eventDate].slots[booking.id];
    }

    renderDashboard();
    renderSchedulePanel();
    $('#booking-detail-dialog').close();
    showToast(t('admin.detail.cancelled'), { duration: 4000 });
  } catch (error) {
    console.error(error);
    showToast(storeErrorMessage(error), { duration: 8000 });
  } finally {
    btn.disabled = false;
    deps.setStatus('');
  }
}

async function handleChangeStatus() {
  const booking = getActiveBooking();
  if (!booking) return;

  const nextStatus = $('#detail-status-select')?.value;
  if (!nextStatus || nextStatus === booking.status) return;

  const needsLock = nextStatus === 'confirmed' || nextStatus === 'completed';
  if (needsLock && booking.status !== 'confirmed' && booking.status !== 'completed') {
    const tempPending = { ...booking, status: 'pending' };
    if (hasBookingConflict(tempPending, bookings, availability)) {
      const proceed = await confirmAction({
        title: t('admin.detail.conflictConfirmTitle'),
        message: t('admin.detail.conflictConfirmMsg', {
          date: formatDateMY(booking.eventDate, { lang: getLang() }),
          start: formatTime12h(booking.startMin),
          end: formatTime12h(booking.endMin)
        }),
        confirmLabel: t('admin.detail.conflictConfirmBtn'),
        danger: true
      });
      if (!proceed) return;
    }
  }

  const btn = $('#detail-save-status');
  btn.disabled = true;
  deps.setStatus('Updating…');

  try {
    const { db } = getFirebase();
    const depositAmount = Number(booking.depositAmount) || settings.depositAmount || 50;
    let depositPaid = Number(booking.depositPaid) || 0;
    let fullPaid = Boolean(booking.fullPaid);

    if (nextStatus === 'pending') {
      depositPaid = 0;
      fullPaid = false;
    } else if (nextStatus === 'confirmed') {
      depositPaid = Math.max(depositPaid, depositAmount);
      fullPaid = false;
    } else if (nextStatus === 'completed') {
      depositPaid = Math.max(depositPaid, depositAmount);
      fullPaid = true;
    } else if (nextStatus === 'cancelled') {
      fullPaid = false;
    }

    const slotRecord = needsLock
      ? { startMin: Number(booking.startMin), endMin: Number(booking.endMin), type: 'booking' }
      : null;

    const updates = {
      [`bookings/${booking.id}/status`]: nextStatus,
      [`bookings/${booking.id}/depositPaid`]: depositPaid,
      [`bookings/${booking.id}/fullPaid`]: fullPaid,
      [`availability/${booking.eventDate}/slots/${booking.id}`]: slotRecord
    };

    await update(ref(db), updates);

    booking.status = nextStatus;
    booking.depositPaid = depositPaid;
    booking.fullPaid = fullPaid;

    if (needsLock) {
      if (!availability[booking.eventDate]) availability[booking.eventDate] = {};
      if (!availability[booking.eventDate].slots) availability[booking.eventDate].slots = {};
      availability[booking.eventDate].slots[booking.id] = slotRecord;
    } else if (availability[booking.eventDate]?.slots) {
      delete availability[booking.eventDate].slots[booking.id];
    }

    renderDashboard();
    renderSchedulePanel();
    openBookingDetail(booking.id);
    showToast(t('admin.detail.statusUpdated', { status: t(`admin.filter.${nextStatus}`) }), { duration: 4000 });
  } catch (error) {
    console.error(error);
    showToast(storeErrorMessage(error), { duration: 8000 });
  } finally {
    btn.disabled = false;
    deps.setStatus('');
  }
}

async function handleDeleteBooking() {
  const booking = getActiveBooking();
  if (!booking) return;

  const affectsSales = booking.status === 'confirmed' || booking.status === 'completed';
  const okay = await confirmAction({
    title: t('admin.detail.deleteConfirmTitle'),
    message: affectsSales
      ? t('admin.detail.deleteConfirmActive', { name: booking.clientName || 'Client', code: booking.bookingCode || '' })
      : t('admin.detail.deleteConfirmSimple', { name: booking.clientName || 'Client', code: booking.bookingCode || '' }),
    confirmLabel: t('admin.detail.deleteConfirmBtn'),
    danger: true
  });
  if (!okay) return;

  const btn = $('#detail-delete-btn');
  btn.disabled = true;
  deps.setStatus('Deleting…');

  try {
    const { db } = getFirebase();
    const updates = {
      [`bookings/${booking.id}`]: null,
      [`availability/${booking.eventDate}/slots/${booking.id}`]: null
    };
    await update(ref(db), updates);

    bookings = bookings.filter(b => b.id !== booking.id);
    if (availability[booking.eventDate]?.slots) {
      delete availability[booking.eventDate].slots[booking.id];
    }
    activeBookingId = null;

    renderDashboard();
    renderSchedulePanel();
    $('#booking-detail-dialog').close();
    showToast(t('admin.detail.deletedToast'), { duration: 4000 });
  } catch (error) {
    console.error(error);
    showToast(storeErrorMessage(error), { duration: 8000 });
  } finally {
    btn.disabled = false;
    deps.setStatus('');
  }
}

/* ------------------------------------------------------------------ */
/* Manual Booking Modal ("+ Tambah Manual")                            */
/* ------------------------------------------------------------------ */

function bindManualDialog() {
  const dialog = $('#manual-booking-dialog');
  const form = $('#manual-booking-form');
  if (!dialog || !form) return;

  $('#manual-booking-close')?.addEventListener('click', () => dialog.close());
  $('#manual-booking-cancel')?.addEventListener('click', () => dialog.close());

  const dateInput = $('#manual-date');
  const paxInput = $('#manual-pax');
  const serviceSelect = $('#manual-service');
  const zoneSelect = $('#manual-transport-zone');
  const feeInput = $('#manual-transport-fee');

  const syncSlotsAndTotal = () => {
    populateManualReadyBySelect();
    recalcManualTotal();
  };

  dateInput?.addEventListener('change', () => {
    const val = dateInput.value;
    const hint = $('#manual-date-hint');
    if (val && !isWeekendDate(val) && !settings.openDates?.[val]) {
      hint.textContent = t('admin.manual.weekdayHint');
    } else {
      hint.textContent = '';
    }
    populateManualReadyBySelect();
  });

  paxInput?.addEventListener('input', syncSlotsAndTotal);
  serviceSelect?.addEventListener('change', recalcManualTotal);
  zoneSelect?.addEventListener('change', () => {
    const selectedZone = settings.transportZones.find(z => z.id === zoneSelect.value);
    if (selectedZone) {
      feeInput.value = String(selectedZone.fee);
    } else {
      feeInput.value = '0';
    }
    recalcManualTotal();
  });
  feeInput?.addEventListener('input', recalcManualTotal);
  $('#manual-addons-wrap')?.addEventListener('change', recalcManualTotal);

  form.addEventListener('submit', handleManualSubmit);
}

function openManualBookingModal(prefillDateISO) {
  const dialog = $('#manual-booking-dialog');
  const form = $('#manual-booking-form');
  if (!dialog || !form) return;

  form.reset();
  $('#manual-error').hidden = true;
  $('#manual-date-hint').textContent = '';

  // Populate event types
  const eventSelect = $('#manual-event-type');
  eventSelect.textContent = '';
  EVENT_TYPES.forEach(type => {
    const opt = document.createElement('option');
    opt.value = type;
    opt.textContent = type;
    eventSelect.appendChild(opt);
  });

  // Populate skin type suggestions (supports free text for multi-pax, e.g. "2 Berminyak, 1 Sensitif")
  const skinInput = $('#manual-skin-type');
  const skinList = $('#manual-skin-list');
  if (skinList) {
    skinList.textContent = '';
    SKIN_TYPES.forEach(skin => {
      const opt = document.createElement('option');
      opt.value = skin;
      skinList.appendChild(opt);
    });
  }
  if (skinInput) skinInput.value = SKIN_TYPES[0];

  // Populate services & add-ons from /content/services
  const allServices = deps.getServices() || [];
  const mainServices = allServices.filter(s => s.type !== 'addon');
  const addonServices = allServices.filter(s => s.type === 'addon');

  const serviceSelect = $('#manual-service');
  serviceSelect.textContent = '';
  mainServices.forEach((s, i) => {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.dataset.title = s.title;
    opt.dataset.price = s.price;
    opt.textContent = `${s.title} (${s.price})`;
    serviceSelect.appendChild(opt);
  });

  const addonsWrap = $('#manual-addons-wrap');
  addonsWrap.textContent = '';
  addonServices.forEach(addon => {
    const label = document.createElement('label');
    label.className = 'addon-check';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.dataset.title = addon.title;
    cb.dataset.price = addon.price;
    const span = document.createElement('span');
    span.textContent = `${addon.title} (${addon.price})`;
    label.append(cb, span);
    addonsWrap.appendChild(label);
  });

  // Populate transport zones
  const zoneSelect = $('#manual-transport-zone');
  zoneSelect.textContent = '';
  settings.transportZones.forEach(z => {
    const opt = document.createElement('option');
    opt.value = z.id;
    opt.textContent = `${z.name} (${formatRM(z.fee)})`;
    zoneSelect.appendChild(opt);
  });
  const manualOpt = document.createElement('option');
  manualOpt.value = MANUAL_TRANSPORT_ID;
  manualOpt.textContent = MANUAL_TRANSPORT_LABEL;
  zoneSelect.appendChild(manualOpt);

  // Default date to prefilled date (from calendar) or next Saturday
  const defaultDate = prefillDateISO || getNextWeekendISO();
  $('#manual-date').value = defaultDate;
  $('#manual-pax').value = '1';
  $('#manual-transport-fee').value = String(settings.transportZones[0]?.fee ?? 0);

  populateManualReadyBySelect();
  recalcManualTotal();

  dialog.showModal();
}

function getNextWeekendISO() {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  for (let i = 0; i < 14; i++) {
    const candidate = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12, 0, 0, 0);
    if (candidate.getDay() === 6 || candidate.getDay() === 0) return toDateISO(candidate);
  }
  return toDateISO(d);
}

function populateManualReadyBySelect() {
  const select = $('#manual-ready-by');
  if (!select) return;
  const prev = select.value;
  const dateISO = $('#manual-date').value;
  const pax = Math.max(1, Number($('#manual-pax').value) || 1);
  const dayAvail = dateISO ? availability[dateISO] : null;
  const openOverride = dateISO ? settings.openDates?.[dateISO] : null;
  const options = getReadyBySlotOptions(dayAvail, pax, settings, openOverride);

  select.textContent = '';
  options.forEach(opt => {
    const el = document.createElement('option');
    el.value = opt.readyByHHMM;
    el.textContent = opt.available
      ? `${opt.label} (${t('admin.detail.startApprox', { time: opt.makeupStartLabel })})`
      : `${opt.label} — ${t('admin.manual.overlapTag')}`;
    select.appendChild(el);
  });

  if (prev && options.some(o => o.readyByHHMM === prev)) {
    select.value = prev;
  } else {
    const firstAvail = options.find(o => o.available) || options[0];
    if (firstAvail) select.value = firstAvail.readyByHHMM;
  }
}

function recalcManualTotal() {
  const serviceSelect = $('#manual-service');
  const selectedOpt = serviceSelect?.selectedOptions?.[0];
  const serviceUnit = parsePrice(selectedOpt?.dataset?.price);
  const pax = Math.max(1, Number($('#manual-pax').value) || 1);

  let addonsTotal = 0;
  $$('#manual-addons-wrap input:checked').forEach(cb => {
    addonsTotal += parsePrice(cb.dataset.price);
  });

  const fee = Math.max(0, Number($('#manual-transport-fee').value) || 0);
  const total = serviceUnit * pax + addonsTotal + fee;
  $('#manual-total-preview').textContent = formatRM(total);
  return total;
}

async function handleManualSubmit(event) {
  event.preventDefault();
  const errorEl = $('#manual-error');
  errorEl.hidden = true;

  const clientName = $('#manual-name').value.trim();
  const eventDate = $('#manual-date').value;
  const eventType = $('#manual-event-type').value;
  const phone = $('#manual-phone').value.trim();
  const fullAddress = $('#manual-address').value.trim();
  const eventStartTime = $('#manual-event-time').value || '';
  const readyByTime = $('#manual-ready-by').value;
  const pax = Math.max(1, Math.min(20, Number($('#manual-pax').value) || 1));
  const skinType = $('#manual-skin-type').value;
  const statusChoice = $('#manual-status').value === 'confirmed' ? 'confirmed' : 'pending';

  if (!clientName || !eventDate || !phone || !fullAddress || !readyByTime) {
    errorEl.textContent = t('admin.manual.errRequired');
    errorEl.hidden = false;
    return;
  }

  const serviceOpt = $('#manual-service').selectedOptions?.[0];
  const serviceTitle = serviceOpt?.dataset?.title || 'Makeup';
  const servicePrice = serviceOpt?.dataset?.price || 'RM0';

  const addons = Array.from($$('#manual-addons-wrap input:checked')).map(cb => ({
    title: cb.dataset.title,
    price: cb.dataset.price
  }));

  const zoneId = $('#manual-transport-zone').value;
  const zoneObj = settings.transportZones.find(z => z.id === zoneId);
  const transportZone = zoneObj ? zoneObj.name : MANUAL_TRANSPORT_LABEL;
  const transportFee = Math.max(0, Number($('#manual-transport-fee').value) || 0);
  const estimatedTotal = recalcManualTotal();
  const depositAmount = settings.depositAmount || 50;

  const readyByMin = hhmmToMinutes(readyByTime);
  const openOverride = settings.openDates?.[eventDate] || null;
  const win = computeBookingWindow(readyByMin, pax, settings, openOverride);

  const submitBtn = $('#manual-booking-submit');
  submitBtn.disabled = true;
  deps.setStatus('Menyimpan tempahan…');

  try {
    const { db } = getFirebase();
    const newId = push(ref(db, 'bookings')).key;

    const record = {
      bookingCode: generateBookingCode(eventDate),
      clientName,
      eventDate,
      eventType,
      phone,
      fullAddress,
      eventStartTime,
      readyByTime,
      startMin: win.blockStartMin,
      endMin: win.blockEndMin,
      pax,
      skinType,
      serviceTitle,
      servicePrice,
      addons,
      transportZone,
      transportFee,
      estimatedTotal,
      depositAmount,
      depositPaid: statusChoice === 'confirmed' ? depositAmount : 0,
      fullPaid: false,
      status: statusChoice,
      source: 'manual',
      createdAt: Date.now()
    };

    const updates = {
      [`bookings/${newId}`]: record
    };

    if (statusChoice === 'confirmed') {
      const slotRecord = {
        startMin: record.startMin,
        endMin: record.endMin,
        type: 'booking'
      };
      updates[`availability/${eventDate}/slots/${newId}`] = slotRecord;
    }

    await update(ref(db), updates);

    bookings.push({ id: newId, ...record });
    if (statusChoice === 'confirmed') {
      if (!availability[eventDate]) availability[eventDate] = {};
      if (!availability[eventDate].slots) availability[eventDate].slots = {};
      availability[eventDate].slots[newId] = {
        startMin: record.startMin,
        endMin: record.endMin,
        type: 'booking'
      };
    }

    renderDashboard();
    renderSchedulePanel();
    $('#manual-booking-dialog').close();
    showToast(
      statusChoice === 'confirmed'
        ? t('admin.manual.savedConfirmed', { code: record.bookingCode })
        : t('admin.manual.savedPending', { code: record.bookingCode }),
      { duration: 5000 }
    );
  } catch (error) {
    console.error(error);
    errorEl.textContent = storeErrorMessage(error);
    errorEl.hidden = false;
  } finally {
    submitBtn.disabled = false;
    deps.setStatus('');
  }
}

/* ------------------------------------------------------------------ */
/* Schedule / Availability Blocking Tab                                */
/* ------------------------------------------------------------------ */

function bindScheduleForm() {
  const form = $('#block-schedule-form');
  if (!form) return;

  const modeInputs = $$('input[name="blockMode"]', form);
  const rangeFields = $('#block-range-fields');

  const syncMode = () => {
    const mode = $('input[name="blockMode"]:checked', form)?.value || 'full';
    rangeFields.hidden = mode === 'full';
  };
  modeInputs.forEach(input => input.addEventListener('change', syncMode));
  syncMode();

  // Populate 30-min time options for custom block range (05:00 – 20:00)
  const startSel = $('#block-start-time');
  const endSel = $('#block-end-time');
  for (let m = OPEN_MIN; m <= CLOSE_MIN; m += 30) {
    const hhmm = minutesToHHMM(m);
    const label = formatTime12h(m);
    const o1 = document.createElement('option');
    o1.value = hhmm;
    o1.textContent = label;
    startSel.appendChild(o1);

    const o2 = document.createElement('option');
    o2.value = hhmm;
    o2.textContent = label;
    endSel.appendChild(o2);
  }
  startSel.value = '08:00';
  endSel.value = '13:00';

  $('#block-date').value = getNextWeekendISO();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const dateISO = $('#block-date').value;
    const mode = $('input[name="blockMode"]:checked', form)?.value || 'full';
    const label = $('#block-label').value.trim() || 'Cuti / Sekatan Admin';

    if (!dateISO) {
      showToast('Sila pilih tarikh untuk disekat.', { duration: 4000 });
      return;
    }

    const submitBtn = $('#block-submit-btn');
    submitBtn.disabled = true;
    deps.setStatus('Menyekat jadual…');

    try {
      const { db } = getFirebase();

      if (mode === 'full') {
        await update(ref(db, `availability/${dateISO}`), { blockedFullDay: true });
        if (!availability[dateISO]) availability[dateISO] = {};
        availability[dateISO].blockedFullDay = true;
      } else {
        const startMin = hhmmToMinutes(startSel.value);
        const endMin = hhmmToMinutes(endSel.value);
        if (!Number.isFinite(startMin) || !Number.isFinite(endMin) || endMin <= startMin) {
          showToast(t('admin.schedule.errRange'), { duration: 4000 });
          return;
        }
        const blockId = `block-${Date.now()}`;
        const slotRecord = { startMin, endMin, type: 'blocked', label };
        await set(ref(db, `availability/${dateISO}/slots/${blockId}`), slotRecord);
        if (!availability[dateISO]) availability[dateISO] = {};
        if (!availability[dateISO].slots) availability[dateISO].slots = {};
        availability[dateISO].slots[blockId] = slotRecord;
      }

      $('#block-label').value = '';
      renderSchedulePanel();
      renderDashboard();
      showToast(t('admin.schedule.blockedToast', { date: formatDateMY(dateISO, { lang: getLang() }) }), { duration: 4000 });
    } catch (error) {
      console.error(error);
      showToast(storeErrorMessage(error), { duration: 8000 });
    } finally {
      submitBtn.disabled = false;
      deps.setStatus('');
    }
  });
}

function renderSchedulePanel() {
  const list = $('#list-availability-blocks');
  if (!list) return;
  list.textContent = '';

  const todayISO = toDateISO(new Date());
  const entries = [];

  const lang = getLang();
  for (const [dateISO, dayData] of Object.entries(availability || {})) {
    if (!dayData || dateISO < todayISO) continue;

    if (dayData.blockedFullDay) {
      entries.push({
        dateISO,
        kind: 'full',
        title: `${formatDateMY(dateISO, { lang })}`,
        subtitle: t('admin.schedule.fullDaySub'),
        canRemove: true
      });
    }

    const slots = getDaySlots(dayData);
    slots.forEach(slot => {
      const matchedBooking = slot.type !== 'blocked'
        ? bookings.find(b => b.id === slot.id)
        : null;
      entries.push({
        dateISO,
        slotId: slot.id,
        kind: slot.type === 'blocked' ? 'blocked-slot' : 'booking-slot',
        title: `${formatDateMY(dateISO, { lang })} · ${formatTime12h(slot.startMin)} – ${formatTime12h(slot.endMin)}`,
        subtitle: slot.type === 'blocked'
          ? t('admin.schedule.manualSub', { label: slot.label || 'Unavailable' })
          : t('admin.schedule.bookingSub', { label: matchedBooking?.clientName || slot.label || 'Client' }),
        canRemove: slot.type === 'blocked'
      });
    });
  }

  entries.sort((a, b) => a.dateISO.localeCompare(b.dateISO));

  if (!entries.length) {
    renderEmpty(list, t('admin.schedule.empty'));
    return;
  }

  entries.forEach(entry => {
    const li = document.createElement('li');
    li.className = 'admin-row no-thumb schedule-row';

    const text = document.createElement('div');
    text.className = 'admin-row-text';

    const title = document.createElement('div');
    title.className = 'admin-row-title';
    const titleSpan = document.createElement('span');
    titleSpan.textContent = entry.title;
    title.appendChild(titleSpan);

    const badge = document.createElement('span');
    badge.className = entry.kind === 'booking-slot' ? 'badge badge-confirmed' : 'badge badge-cancelled';
    badge.textContent = entry.kind === 'booking-slot' ? t('admin.schedule.badgeBooking') : t('admin.schedule.badgeBlocked');
    title.appendChild(badge);

    const sub = document.createElement('div');
    sub.className = 'admin-row-sub';
    sub.textContent = entry.subtitle;

    text.append(title, sub);
    li.appendChild(text);

    if (entry.canRemove) {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-secondary btn-sm';
      removeBtn.textContent = t('admin.schedule.unblock');
      removeBtn.addEventListener('click', () => removeAvailabilityBlock(entry));
      li.appendChild(removeBtn);
    } else {
      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'btn btn-ghost btn-sm';
      viewBtn.textContent = t('admin.schedule.view');
      viewBtn.addEventListener('click', () => openBookingDetail(entry.slotId));
      li.appendChild(viewBtn);
    }

    list.appendChild(li);
  });
}

async function removeAvailabilityBlock(entry) {
  deps.setStatus('Membuka slot…');
  try {
    const { db } = getFirebase();
    if (entry.kind === 'full') {
      await update(ref(db, `availability/${entry.dateISO}`), { blockedFullDay: null });
      if (availability[entry.dateISO]) delete availability[entry.dateISO].blockedFullDay;
    } else {
      await set(ref(db, `availability/${entry.dateISO}/slots/${entry.slotId}`), null);
      if (availability[entry.dateISO]?.slots) delete availability[entry.dateISO].slots[entry.slotId];
    }
    renderSchedulePanel();
    renderDashboard();
    showToast(t('admin.schedule.unblockedToast'), { duration: 4000 });
  } catch (error) {
    console.error(error);
    showToast(storeErrorMessage(error), { duration: 8000 });
  } finally {
    deps.setStatus('');
  }
}

/* ------------------------------------------------------------------ */
/* Open Extra Date (Any Day — Weekday or Short-Notice Weekend)         */
/* ------------------------------------------------------------------ */

function bindOpenDateForm() {
  const form = $('#open-date-form');
  if (!form) return;

  const modeInputs = $$('input[name="openHoursMode"]', form);
  const rangeFields = $('#open-hours-fields');
  const syncMode = () => {
    const mode = $('input[name="openHoursMode"]:checked', form)?.value || 'default';
    rangeFields.hidden = mode === 'default';
  };
  modeInputs.forEach(input => input.addEventListener('change', syncMode));
  syncMode();

  // Populate 30-min time options from 05:00 to 23:00 (supports evening weekday slots)
  const startSel = $('#open-start-time');
  const endSel = $('#open-end-time');
  for (let m = OPEN_MIN; m <= 1380; m += 30) {
    const hhmm = minutesToHHMM(m);
    const label = formatTime12h(m);
    const o1 = document.createElement('option');
    o1.value = hhmm;
    o1.textContent = label;
    startSel.appendChild(o1);

    const o2 = document.createElement('option');
    o2.value = hhmm;
    o2.textContent = label;
    endSel.appendChild(o2);
  }
  startSel.value = '05:00';
  endSel.value = '20:00';

  const dateInput = $('#open-date-input');
  const todayISO = toDateISO(new Date());
  if (dateInput) {
    dateInput.min = todayISO;
    dateInput.value = todayISO;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const dateISO = dateInput.value;
    const mode = $('input[name="openHoursMode"]:checked', form)?.value || 'default';
    const label = $('#open-date-label').value.trim();

    if (!dateISO || dateISO < toDateISO(new Date())) {
      showToast(t('admin.openDate.errPast'), { duration: 4000 });
      return;
    }

    let startMin = OPEN_MIN;
    let endMin = CLOSE_MIN;
    if (mode === 'custom') {
      startMin = hhmmToMinutes(startSel.value);
      endMin = hhmmToMinutes(endSel.value);
      if (!Number.isFinite(startMin) || !Number.isFinite(endMin) || endMin <= startMin) {
        showToast(t('admin.schedule.errRange'), { duration: 4000 });
        return;
      }
    }

    const submitBtn = $('#open-date-submit');
    submitBtn.disabled = true;
    deps.setStatus('Saving…');

    try {
      const { db } = getFirebase();
      const entry = { date: dateISO, label, startMin, endMin };
      await set(ref(db, `bookingSettings/openDates/${dateISO}`), entry);
      if (!settings.openDates) settings.openDates = {};
      settings.openDates[dateISO] = entry;

      $('#open-date-label').value = '';
      renderOpenDatesList();
      renderAdminCalendar();
      showToast(t('admin.openDate.openedToast', { date: formatDateMY(dateISO, { lang: getLang() }) }), { duration: 4000 });
    } catch (error) {
      console.error(error);
      showToast(storeErrorMessage(error), { duration: 8000 });
    } finally {
      submitBtn.disabled = false;
      deps.setStatus('');
    }
  });
}

function renderOpenDatesList() {
  const list = $('#list-open-dates');
  if (!list) return;
  list.textContent = '';

  const todayISO = toDateISO(new Date());
  const lang = getLang();
  const entries = Object.values(settings.openDates || {})
    .filter(item => item && item.date >= todayISO)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (!entries.length) {
    renderEmpty(list, t('admin.openDate.empty'));
    return;
  }

  entries.forEach(entry => {
    const li = document.createElement('li');
    li.className = 'admin-row no-thumb schedule-row';

    const text = document.createElement('div');
    text.className = 'admin-row-text';

    const title = document.createElement('div');
    title.className = 'admin-row-title';
    const titleSpan = document.createElement('span');
    titleSpan.textContent = formatDateMY(entry.date, { lang });
    title.appendChild(titleSpan);

    const badge = document.createElement('span');
    badge.className = 'badge badge-open';
    badge.textContent = t('admin.openDate.badge');
    title.appendChild(badge);

    const sub = document.createElement('div');
    sub.className = 'admin-row-sub';
    const hoursText = `${formatTime12h(entry.startMin)} – ${formatTime12h(entry.endMin)}`;
    sub.textContent = entry.label ? `${hoursText} · ${entry.label}` : hoursText;

    text.append(title, sub);
    li.appendChild(text);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn btn-secondary btn-sm';
    closeBtn.textContent = t('admin.openDate.closeBtn');
    closeBtn.addEventListener('click', () => removeOpenDate(entry.date));
    li.appendChild(closeBtn);

    list.appendChild(li);
  });
}

async function removeOpenDate(dateISO) {
  deps.setStatus('Updating…');
  try {
    const { db } = getFirebase();
    await set(ref(db, `bookingSettings/openDates/${dateISO}`), null);
    if (settings.openDates) delete settings.openDates[dateISO];
    renderOpenDatesList();
    renderAdminCalendar();
    showToast(t('admin.openDate.closedToast'), { duration: 4000 });
  } catch (error) {
    console.error(error);
    showToast(storeErrorMessage(error), { duration: 8000 });
  } finally {
    deps.setStatus('');
  }
}

/* ------------------------------------------------------------------ */
/* WhatsApp Quotation Template Editor                                  */
/* ------------------------------------------------------------------ */

function bindQuotationForm() {
  const form = $('#quotation-template-form');
  const chipsWrap = $('#quotation-placeholder-chips');
  const textarea = $('#setting-quotation-template');
  const previewBox = $('#quotation-preview-box');
  const previewBtn = $('#preview-quotation-btn');
  if (!form || !textarea) return;

  if (chipsWrap) {
    chipsWrap.textContent = '';
    QUOTATION_PLACEHOLDERS.forEach(token => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'placeholder-chip';
      chip.textContent = token;
      chip.addEventListener('click', () => {
        const start = textarea.selectionStart ?? textarea.value.length;
        const end = textarea.selectionEnd ?? textarea.value.length;
        textarea.value = textarea.value.slice(0, start) + token + textarea.value.slice(end);
        textarea.focus();
        const cursor = start + token.length;
        textarea.setSelectionRange(cursor, cursor);
        if (previewBox && !previewBox.hidden) updateQuotationPreview();
      });
      chipsWrap.appendChild(chip);
    });
  }

  const updateQuotationPreview = () => {
    if (!previewBox) return;
    previewBox.textContent = buildQuotationWhatsAppMessage(SAMPLE_BOOKING, {
      ...settings,
      quotationTemplate: textarea.value
    });
  };

  textarea.addEventListener('input', () => {
    if (previewBox && !previewBox.hidden) updateQuotationPreview();
  });

  previewBtn?.addEventListener('click', () => {
    const willShow = previewBox.hidden;
    previewBox.hidden = !willShow;
    if (willShow) updateQuotationPreview();
    previewBtn.textContent = willShow ? t('admin.quotation.hidePreviewBtn') : t('admin.quotation.previewBtn');
  });

  $('#reset-quotation-btn')?.addEventListener('click', () => {
    textarea.value = DEFAULT_QUOTATION_TEMPLATE;
    if (previewBox && !previewBox.hidden) updateQuotationPreview();
    showToast(t('admin.quotation.resetToast'), { duration: 4000 });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const saveBtn = $('#save-quotation-btn');
    saveBtn.disabled = true;
    deps.setStatus('Saving…');

    try {
      const rawText = textarea.value.trim();
      const valueToSave = rawText === DEFAULT_QUOTATION_TEMPLATE.trim() ? '' : rawText;
      const { db } = getFirebase();
      await update(ref(db, 'bookingSettings'), { quotationTemplate: valueToSave });
      settings.quotationTemplate = valueToSave;
      showToast(t('admin.quotation.savedToast'), { duration: 4000 });
    } catch (error) {
      console.error(error);
      showToast(storeErrorMessage(error), { duration: 8000 });
    } finally {
      saveBtn.disabled = false;
      deps.setStatus('');
    }
  });
}

function renderQuotationPanel() {
  const textarea = $('#setting-quotation-template');
  if (!textarea) return;
  textarea.value = (settings.quotationTemplate && settings.quotationTemplate.trim())
    ? settings.quotationTemplate
    : DEFAULT_QUOTATION_TEMPLATE;
}

/* ------------------------------------------------------------------ */
/* Default Theme Settings (Frontpage & Admin)                          */
/* ------------------------------------------------------------------ */

function bindThemeSettingsForm() {
  const form = $('#theme-settings-form');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const btn = $('#save-theme-btn');
    btn.disabled = true;
    deps.setStatus('Saving…');

    try {
      const defaultPublicTheme = $('#setting-public-theme')?.value || 'auto';
      const defaultAdminTheme = $('#setting-admin-theme')?.value || 'auto';

      const { db } = getFirebase();
      await update(ref(db, 'bookingSettings'), { defaultPublicTheme, defaultAdminTheme });

      settings.defaultPublicTheme = defaultPublicTheme;
      settings.defaultAdminTheme = defaultAdminTheme;

      applySiteDefaultTheme(defaultPublicTheme, { scope: 'public' });
      applySiteDefaultTheme(defaultAdminTheme, { scope: 'admin', forcePreview: true });
      showToast(t('admin.theme.savedToast'), { duration: 4000 });
    } catch (error) {
      console.error(error);
      showToast(storeErrorMessage(error), { duration: 8000 });
    } finally {
      btn.disabled = false;
      deps.setStatus('');
    }
  });
}

function renderThemeSettingsPanel() {
  const pubSel = $('#setting-public-theme');
  const admSel = $('#setting-admin-theme');
  if (pubSel) pubSel.value = settings.defaultPublicTheme || 'auto';
  if (admSel) admSel.value = settings.defaultAdminTheme || 'auto';
}

/* ------------------------------------------------------------------ */
/* Booking Settings & Transport Zones CRUD                             */
/* ------------------------------------------------------------------ */

function bindSettingsForm() {
  const form = $('#booking-settings-form');
  if (!form) return;

  $('#add-zone-btn')?.addEventListener('click', () => {
    const nameInput = $('#new-zone-name');
    const feeInput = $('#new-zone-fee');
    const name = nameInput.value.trim();
    const fee = Math.max(0, Number(feeInput.value) || 0);

    if (!name) {
      nameInput.focus();
      return;
    }

    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `zone-${Date.now()}`;
    const uniqueId = draftZones.some(z => z.id === id) ? `${id}-${Date.now().toString().slice(-3)}` : id;
    draftZones.push({ id: uniqueId, name, fee });
    nameInput.value = '';
    feeInput.value = '';
    renderZonesList();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const btn = $('#save-settings-btn');
    btn.disabled = true;
    deps.setStatus('Menyimpan tetapan…');

    try {
      const next = normalizeBookingSettings({
        whatsappNumber: $('#setting-whatsapp').value.trim(),
        depositAmount: Number($('#setting-deposit').value),
        baseDurationHours: Number($('#setting-base-hours').value),
        extraPaxHours: Number($('#setting-extra-hours').value),
        travelBufferHours: Number($('#setting-buffer-hours').value),
        leadTimeDays: Number($('#setting-lead-days').value),
        transportZones: draftZones,
        openDates: settings.openDates,
        quotationTemplate: settings.quotationTemplate
      });

      const { db } = getFirebase();
      await update(ref(db, 'bookingSettings'), {
        whatsappNumber: next.whatsappNumber,
        depositAmount: next.depositAmount,
        baseDurationHours: next.baseDurationHours,
        extraPaxHours: next.extraPaxHours,
        travelBufferHours: next.travelBufferHours,
        leadTimeDays: next.leadTimeDays,
        transportZones: next.transportZones
      });
      settings = next;
      draftZones = settings.transportZones.map(z => ({ ...z }));
      renderSettingsPanel();
      showToast(t('admin.settings.savedToast'), { duration: 4000 });
    } catch (error) {
      console.error(error);
      showToast(storeErrorMessage(error), { duration: 8000 });
    } finally {
      btn.disabled = false;
      deps.setStatus('');
    }
  });
}

function renderSettingsPanel() {
  const form = $('#booking-settings-form');
  if (!form) return;

  $('#setting-whatsapp').value = settings.whatsappNumber;
  $('#setting-deposit').value = String(settings.depositAmount);
  $('#setting-base-hours').value = String(settings.baseDurationHours);
  $('#setting-extra-hours').value = String(settings.extraPaxHours);
  $('#setting-buffer-hours').value = String(settings.travelBufferHours);
  $('#setting-lead-days').value = String(settings.leadTimeDays);
  renderZonesList();
}

function renderZonesList() {
  const list = $('#transport-zones-list');
  if (!list) return;
  list.textContent = '';

  if (!draftZones.length) {
    renderEmpty(list, 'Tiada kawasan transport ditetapkan.');
    return;
  }

  draftZones.forEach((zone, index) => {
    const li = document.createElement('li');
    li.className = 'zone-row';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'input zone-name-input';
    nameInput.value = zone.name;
    nameInput.setAttribute('aria-label', 'Nama kawasan');
    nameInput.addEventListener('input', () => {
      draftZones[index].name = nameInput.value.trim();
    });

    const feeInput = document.createElement('input');
    feeInput.type = 'number';
    feeInput.min = '0';
    feeInput.step = '1';
    feeInput.className = 'input zone-fee-input';
    feeInput.value = String(zone.fee);
    feeInput.setAttribute('aria-label', 'Caj transport RM');
    feeInput.addEventListener('input', () => {
      draftZones[index].fee = Math.max(0, Number(feeInput.value) || 0);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'icon-btn zone-del-btn';
    delBtn.setAttribute('aria-label', `Buang ${zone.name}`);
    delBtn.textContent = '×';
    delBtn.disabled = draftZones.length <= 1;
    delBtn.addEventListener('click', () => {
      draftZones.splice(index, 1);
      renderZonesList();
    });

    li.append(nameInput, feeInput, delBtn);
    list.appendChild(li);
  });
}
