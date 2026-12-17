/**
 * touchbytiha — Lightweight EN / BM i18n Manager
 * Default: English ('en'), toggleable to Bahasa Melayu ('bm').
 * Persisted in localStorage under 'touchbytiha-lang'.
 */

const LANG_KEY = 'touchbytiha-lang';

export const TRANSLATIONS = {
  en: {
    // Nav & Footer
    'nav.portfolio': 'Portfolio',
    'nav.about': 'About',
    'nav.services': 'Services',
    'nav.testimonials': 'Testimonials',
    'nav.booking': 'Book Now',
    'nav.contact': 'Contact',

    // Hero
    'hero.subtitle': 'Enhancing your natural beauty for the days you want to feel your absolute best.',
    'hero.ctaBook': 'Book a Slot',
    'hero.ctaPortfolio': 'View Portfolio',

    // Portfolio
    'portfolio.tag': 'Selected Works',
    'portfolio.titlePrefix': 'The',
    'portfolio.titleAccent': 'Lookbook',
    'portfolio.desc': 'A curated collection of bridal, editorial, and creative makeup artistry.',

    // About
    'about.tag': 'About Me',
    'about.titlePrefix': 'The Artist',
    'about.titleAccent': 'Behind the Brush',
    'about.p1': "I'm a part-time makeup artist, and honestly, I love it that way. Makeup is my creative escape from the busy everyday life. Keeping it as a side passion makes me genuinely excited every single time someone new sits in my chair. My goal is simple, I just want you to look and feel authentically you, but with an extra touch of radiance.",
    'about.p2': "Whether it is for your wedding day, a special event, or just a simple soft-glam moment, I'm here for it. I bring all my love for makeup into every session, hoping you will leave with a big smile, more confidence, and a little bit of magic.",

    // Services
    'services.tag': 'What I Offer',
    'services.titlePrefix': 'Services &',
    'services.titleAccent': 'Pricing',
    'services.desc': 'Tailored experiences for every occasion. All services include a personalized consultation.',
    'services.bookNow': 'Book Now',
    'services.mostPopular': 'Most Popular',

    // Testimonials
    'testimonials.tag': 'Real Stories',
    'testimonials.titlePrefix': 'Client',
    'testimonials.titleAccent': 'Testimonials',
    'testimonials.desc': 'Genuine feedback from real clients. Screenshots of actual conversations.',

    // Contact
    'contact.tag': 'Get In Touch',
    'contact.titlePrefix': "Let's Create",
    'contact.titleAccent': 'Something Beautiful',
    'contact.desc': "Ready to book your session or have questions? I'd love to hear from you.",
    'contact.hoursLabel': 'Hours',
    'contact.hoursValue': 'Sat & Sun: 5:00 AM – 8:00 PM',

    // Footer
    'footer.quickLinks': 'Quick Links',
    'footer.services': 'Services',
    'footer.connect': 'Connect',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Service',

    // Booking Section
    'booking.titlePrefix': 'Book Your',
    'booking.titleAccent': 'Makeup Slot',
    'booking.leadNote': 'Bookings are open for Saturdays & Sundays only (at least {days} days in advance, 5:00 AM – 8:00 PM).',
    'booking.step1Title': 'Select Date & Time',
    'booking.step1Desc': 'Choose your weekend date, number of pax, and when you need to be ready.',
    'booking.calPrev': 'Previous month',
    'booking.calNext': 'Next month',
    'booking.calLegendAvail': 'Available (Sat & Sun)',
    'booking.calLegendExtra': 'Special open date',
    'booking.calLegendSelected': 'Selected',
    'booking.morningChargeNote': 'Note: An early morning charge of RM10 applies for the 7:30 AM ready-by slot.',
    'booking.paxTitle': 'Number of Pax',
    'booking.durationNote': 'Estimated makeup duration ({pax} pax): {duration}',
    'booking.readyByHeading': 'What time do you need to be ready?',
    'booking.slotsPickDate': 'Select a Saturday or Sunday on the calendar to view available time slots.',
    'booking.slotsLoading': 'Checking live slot availability…',
    'booking.slotsFullDay': 'This date is fully booked or unavailable. Please choose another weekend.',
    'booking.slotsNoneForPax': 'No available time slots long enough for {pax} pax on this date. Try another date or fewer pax.',
    'booking.schedulePreview': 'Ready by {ready} · Est. makeup start: {start} ({duration})',

    'booking.step2Title': 'Details & Package',
    'booking.step2Desc': 'Fill in your event details so Tiha can prepare your official quotation.',
    'booking.stripDate': 'Date',
    'booking.stripTime': 'Ready By',
    'booking.stripPax': 'Pax',
    'booking.notSelected': 'Not selected',
    'booking.paxUnit': '{pax} person(s)',
    'booking.nameLabel': 'Full Name *',
    'booking.namePlaceholder': 'e.g. Nurul Aina',
    'booking.phoneLabel': 'Phone No. (WhatsApp) *',
    'booking.phonePlaceholder': 'e.g. 011-1234 5678',
    'booking.eventTypeLabel': 'Event Type *',
    'booking.eventTimeLabel': 'Event Start Time *',
    'booking.addressLabel': 'Full Makeup Location Address *',
    'booking.addressPlaceholder': 'House no., street, area & city',
    'booking.skinTypeLabel': 'Skin Type',
    'booking.skinPaxMain': 'Pax 1 (Main)',
    'booking.skinPaxOther': 'Pax {n}',
    'booking.skinSummary': 'Summary: {summary}',
    'booking.serviceLabel': 'Main Package *',
    'booking.transportLabel': 'Transport Zone *',
    'booking.transportManual': 'Other (Manual Quote)',
    'booking.transportManualShort': 'Manual quote',
    'booking.transportManualHint': 'Transport fee for outside areas will be calculated manually and shared in your WhatsApp quotation.',
    'booking.addonsLabel': 'Add-ons (Optional)',
    'booking.addonsEmpty': 'No add-ons available at the moment.',
    'booking.lensNote': 'Note: Contact lens add-on requires at least 1 week advance notice.',

    'booking.summaryTitle': 'Estimated Summary',
    'booking.summaryTransport': 'Transport ({zone})',
    'booking.summaryTotal': 'Estimated Total',
    'booking.summaryDeposit': 'Booking Deposit',
    'booking.summaryBalance': 'Remaining Balance',
    'booking.tc1': 'RM{deposit} deposit is strictly non-refundable.',
    'booking.tc2': 'Date and time are subject to availability and approval.',
    'booking.tc3': 'Full balance must be settled at least 1 day before the event.',
    'booking.tc4': 'Slots are only locked once deposit is received (first pay, first served).',
    'booking.tcAgree': 'I understand and agree to the Terms & Conditions above.',
    'booking.submitBtn': 'Submit Booking Request',
    'booking.submittingBtn': 'Submitting request…',
    'booking.askBtn': 'Have a Question? WhatsApp First',

    // Validation & Errors
    'booking.errDate': 'Please select a Saturday or Sunday at least {days} days from today.',
    'booking.errSlot': 'Please choose an available "Ready by" time slot.',
    'booking.errName': 'Please enter your full name.',
    'booking.errPhone': 'Please enter a valid WhatsApp phone number.',
    'booking.errAddress': 'Please enter the full makeup location address.',
    'booking.errEventTime': 'Please enter your event start time.',
    'booking.errTc': 'Please tick the Terms & Conditions checkbox before submitting.',
    'booking.errSlotTaken': 'Sorry, that time slot was just locked. Please select another available time.',
    'booking.errSubmit': 'Could not submit right now. Please try again or reach out to Tiha directly on WhatsApp.',

    // Success state
    'booking.successTitle': 'Booking Request Received!',
    'booking.successNote': 'Your request is currently Pending and will only be locked once the RM{deposit} deposit is received (first pay, first served). Tap below to send your details to Tiha on WhatsApp.',
    'booking.successWaBtn': 'Send Details to Tiha on WhatsApp',
    'booking.successResetBtn': 'Submit Another Request',

    // Calendar weekday abbreviations (Mon..Sun)
    'cal.d0': 'Mon', 'cal.d1': 'Tue', 'cal.d2': 'Wed', 'cal.d3': 'Thu',
    'cal.d4': 'Fri', 'cal.d5': 'Sat', 'cal.d6': 'Sun',

    // Skin types display
    'skin.Normal': 'Normal',
    'skin.Berminyak': 'Oily',
    'skin.Kering': 'Dry',
    'skin.Kombinasi': 'Combination',
    'skin.Sensitif': 'Sensitive',

    // Admin — Login & Header
    'admin.loginSub': 'Sign in to manage the site.',
    'admin.email': 'Email',
    'admin.password': 'Password',
    'admin.show': 'Show',
    'admin.hide': 'Hide',
    'admin.signIn': 'Sign in',
    'admin.signingIn': 'Signing in…',
    'admin.logout': 'Log out',

    // Admin — Tabs
    'admin.tab.bookings': 'Bookings',
    'admin.tab.schedule': 'Schedule & Settings',
    'admin.tab.portfolio': 'Portfolio',
    'admin.tab.testimonials': 'Testimonials',
    'admin.tab.services': 'Services',
    'admin.tab.note': 'Note',
    'admin.tab.tools': 'Tools',

    // Admin — Bookings Panel
    'admin.bookings.title': 'Bookings',
    'admin.bookings.addManual': '+ Add Manual',
    'admin.bookings.refresh': 'Refresh bookings',
    'admin.kpi.pending': 'Pending Review',
    'admin.kpi.week': 'Upcoming Jobs',
    'admin.kpi.pax': 'Clients Made Up',
    'admin.kpi.paxUnit': 'person(s)',
    'admin.kpi.deposit': 'Deposits Collected',
    'admin.kpi.revenue': 'Monthly Sales',
    'admin.month.prev': 'Previous month',
    'admin.month.next': 'Next month',
    'admin.month.history': 'History',
    'admin.month.onlyThisMonth': 'This month only',
    'admin.month.allDates': 'All dates',
    'admin.history.title': 'Monthly Sales & History',
    'admin.history.allTime': 'All-Time Summary',
    'admin.history.totalJobs': 'Total Jobs',
    'admin.history.totalPax': 'People Made Up',
    'admin.history.totalDeposits': 'Total Deposits',
    'admin.history.totalSales': 'Total Sales',
    'admin.history.empty': 'No confirmed or completed bookings recorded yet.',
    'admin.history.rowMeta': '{jobs} job(s) · {pax} made up · Deposits {deposits}',

    // Admin — Booking Calendar Card
    'admin.cal.title': 'Booking Calendar',
    'admin.cal.hide': 'Hide',
    'admin.cal.show': 'Show',
    'admin.cal.legendConfirmed': 'Confirmed',
    'admin.cal.legendPending': 'Pending',
    'admin.cal.legendConflict': 'Conflict',
    'admin.cal.legendBlocked': 'Blocked',
    'admin.cal.pickHint': 'Tap any date from today onwards to see client details.',
    'admin.cal.noBookings': 'No bookings on this date.',
    'admin.cal.daySummary': '{jobs} booking(s) · {pax} pax',
    'admin.cal.blockedFullDay': 'Full day blocked (Unavailable)',
    'admin.cal.extraOpen': 'Extra open date ({hours})',
    'admin.cal.addForDate': '+ Add Manual for this date',
    'admin.filter.all': 'All',
    'admin.filter.pending': 'Pending',
    'admin.filter.confirmed': 'Confirmed',
    'admin.filter.completed': 'Completed',
    'admin.filter.cancelled': 'Cancelled',
    'admin.bookings.emptyAll': 'No booking requests yet. Click "+ Add Manual" to log WhatsApp/IG bookings.',
    'admin.bookings.emptyFiltered': 'No bookings with status "{status}".',
    'admin.bookings.conflictBadge': 'Slot Conflict',
    'admin.bookings.readyBy': 'Ready by',
    'admin.bookings.paidFull': 'Full payment completed',
    'admin.bookings.paidDeposit': 'Deposit {amount} paid',
    'admin.bookings.unpaidManual': 'Manual · Unpaid deposit',
    'admin.bookings.unpaidWeb': 'Website · Unpaid deposit',
    'admin.bookings.refreshed': 'Bookings refreshed.',

    // Admin — Booking Detail Modal
    'admin.detail.title': 'Booking Details',
    'admin.detail.conflictAlert': 'Slot Conflict: This booking overlaps an already confirmed slot or blocked schedule on the same date.',
    'admin.detail.transportFee': 'Transport Fee (RM)',
    'admin.detail.finalTotal': 'Final Total (RM)',
    'admin.detail.savePrice': 'Save Price',
    'admin.detail.sendQuotation': 'Send Quotation (WhatsApp)',
    'admin.detail.confirmLock': 'Confirm & Lock Slot',
    'admin.detail.markCompleted': 'Mark Completed',
    'admin.detail.cancelReject': 'Cancel / Reject',
    'admin.detail.balancePreview': 'Deposit: {deposit} · Balance: {balance}',
    'admin.detail.date': 'Date',
    'admin.detail.event': 'Event',
    'admin.detail.phone': 'Phone',
    'admin.detail.address': 'Address',
    'admin.detail.eventTime': 'Event Time',
    'admin.detail.readyBy': 'Ready By',
    'admin.detail.startApprox': 'Start ~{time}',
    'admin.detail.lockedWindow': 'Locked Window',
    'admin.detail.paxSkin': 'Pax & Skin',
    'admin.detail.package': 'Package',
    'admin.detail.addons': 'Add-ons',
    'admin.detail.none': 'None',
    'admin.detail.transportZone': 'Transport Zone',
    'admin.detail.sourcePayment': 'Source & Payment',
    'admin.detail.paidInFullTag': 'Paid in full',
    'admin.detail.priceSaved': 'Price & transport fee updated.',
    'admin.detail.slotConfirmed': 'Slot confirmed & locked for {name}.',
    'admin.detail.markedCompleted': 'Booking for {name} marked completed.',
    'admin.detail.cancelled': 'Booking cancelled & slot reopened.',
    'admin.detail.conflictConfirmTitle': 'Slot conflict detected!',
    'admin.detail.conflictConfirmMsg': '{date} ({start} – {end}) overlaps an existing locked slot. Lock this slot anyway?',
    'admin.detail.conflictConfirmBtn': 'Yes, Lock Slot',
    'admin.detail.cancelConfirmTitle': 'Cancel this booking?',
    'admin.detail.cancelConfirmLocked': 'Cancelling "{name}" will reopen the {date} slot for other clients.',
    'admin.detail.cancelConfirmPending': 'Mark "{name}" as cancelled?',
    'admin.detail.cancelConfirmBtn': 'Yes, Cancel',
    'admin.detail.changeStatus': 'Change Status',
    'admin.detail.updateStatus': 'Update Status',
    'admin.detail.statusUpdated': 'Status updated to {status}.',
    'admin.detail.deletePermanent': 'Delete Booking Permanently',
    'admin.detail.deleteConfirmTitle': 'Delete booking permanently?',
    'admin.detail.deleteConfirmActive': 'Deleting "{name}" ({code}) cannot be undone. It will also remove this job from monthly sales/deposit totals and reopen its calendar slot.',
    'admin.detail.deleteConfirmSimple': 'Permanently delete "{name}" ({code})? This cannot be undone.',
    'admin.detail.deleteConfirmBtn': 'Delete Permanently',
    'admin.detail.deletedToast': 'Booking permanently deleted.',

    // Admin — Manual Booking Modal
    'admin.manual.title': 'Add Manual Booking',
    'admin.manual.name': 'Client Name',
    'admin.manual.namePh': 'Full name',
    'admin.manual.date': 'Event Date',
    'admin.manual.weekdayHint': 'Note: This date is a weekday (not Sat/Sun).',
    'admin.manual.eventType': 'Event Type',
    'admin.manual.phone': 'Phone No.',
    'admin.manual.pax': 'Number of Pax',
    'admin.manual.address': 'Full Address',
    'admin.manual.addressPh': 'Makeup location address',
    'admin.manual.eventTime': 'Event Start Time',
    'admin.manual.readyBy': 'Ready By',
    'admin.manual.overlapTag': 'Overlap',
    'admin.manual.skinType': 'Skin Type',
    'admin.manual.skinPh': 'e.g. Normal / 2 Oily, 1 Sensitive',
    'admin.manual.package': 'Main Package',
    'admin.manual.addons': 'Add-ons (optional)',
    'admin.manual.transportZone': 'Transport Zone',
    'admin.manual.transportFee': 'Transport Fee (RM)',
    'admin.manual.initialStatus': 'Initial Status',
    'admin.manual.statusConfirmed': 'Confirmed (Deposit received & lock slot)',
    'admin.manual.statusPending': 'Pending (Awaiting deposit)',
    'admin.manual.estTotal': 'Estimated Total',
    'admin.manual.cancel': 'Cancel',
    'admin.manual.save': 'Save Booking',
    'admin.manual.errRequired': 'Please complete Name, Date, Phone, Address, and Ready By time.',
    'admin.manual.savedConfirmed': 'Manual booking added & slot locked ({code}).',
    'admin.manual.savedPending': 'Manual booking added ({code}).',

    // Admin — Schedule & Settings
    'admin.schedule.title': 'Schedule & Settings',
    'admin.schedule.blockTitle': 'Block Date / Time',
    'admin.schedule.blockHint': 'Block a full weekend day or specific time window (e.g. personal leave) so clients cannot book those slots.',
    'admin.schedule.date': 'Date',
    'admin.schedule.fullDay': 'Block full day',
    'admin.schedule.timeRange': 'Specific time range',
    'admin.schedule.from': 'From',
    'admin.schedule.to': 'To',
    'admin.schedule.label': 'Label (optional)',
    'admin.schedule.labelPh': 'e.g. Personal leave / Private event',
    'admin.schedule.blockBtn': 'Block Slot',
    'admin.schedule.activeTitle': 'Locked Slots & Active Blocks',
    'admin.schedule.empty': 'No blocked dates or locked slots right now.',
    'admin.schedule.fullDaySub': 'Blocked full day (Off / Unavailable)',
    'admin.schedule.manualSub': 'Manual block: {label}',
    'admin.schedule.bookingSub': 'Locked booking: {label}',
    'admin.schedule.badgeBooking': 'Booking',
    'admin.schedule.badgeBlocked': 'Blocked',
    'admin.schedule.unblock': 'Unblock',
    'admin.schedule.view': 'View',
    'admin.schedule.blockedToast': '{date} has been blocked.',
    'admin.schedule.unblockedToast': 'Block removed & slot reopened.',
    'admin.schedule.errRange': 'End time must be later than start time.',

    'admin.openDate.title': 'Open Extra Date (Any Day)',
    'admin.openDate.hint': 'Open a specific weekday or short-notice weekend date so clients can book immediately (bypasses the 7-day lead time).',
    'admin.openDate.date': 'Date to Open',
    'admin.openDate.defaultHours': 'Default hours (5:00 AM – 8:00 PM)',
    'admin.openDate.customHours': 'Custom hours',
    'admin.openDate.label': 'Note (optional)',
    'admin.openDate.labelPh': 'e.g. Public holiday / Annual leave',
    'admin.openDate.submit': 'Open Date',
    'admin.openDate.activeTitle': 'Extra Opened Dates',
    'admin.openDate.empty': 'No extra dates opened right now.',
    'admin.openDate.badge': 'Open',
    'admin.openDate.closeBtn': 'Close Date',
    'admin.openDate.openedToast': '{date} is now open for bookings.',
    'admin.openDate.closedToast': 'Extra open date removed.',
    'admin.openDate.errPast': 'Please choose today or a future date.',

    'admin.quotation.title': 'WhatsApp Quotation Template',
    'admin.quotation.hint': 'Customize the message sent when you tap "Send Quotation (WhatsApp)". Tap any tag below to insert dynamic booking details.',
    'admin.quotation.tagsLabel': 'Tap to insert placeholder',
    'admin.quotation.templateLabel': 'Message Template',
    'admin.quotation.previewBtn': 'Preview',
    'admin.quotation.hidePreviewBtn': 'Hide Preview',
    'admin.quotation.resetBtn': 'Reset Default',
    'admin.quotation.saveBtn': 'Save Template',
    'admin.quotation.savedToast': 'Quotation template saved.',
    'admin.quotation.resetToast': 'Reset to default template (click Save Template to keep).',

    'admin.settings.title': 'Booking Settings',
    'admin.settings.hint': 'Configure your WhatsApp number, deposit amount, makeup durations, lead time, and transport zones.',
    'admin.settings.whatsapp': 'WhatsApp Number (without +)',
    'admin.settings.deposit': 'Deposit (RM)',
    'admin.settings.leadDays': 'Min. Lead Time (Days)',
    'admin.settings.baseHrs': 'Base 1 Pax (Hrs)',
    'admin.settings.extraHrs': 'Extra Pax (Hrs)',
    'admin.settings.bufferHrs': 'Travel Buffer (Hrs)',
    'admin.settings.zones': 'Transport Zones',
    'admin.settings.zonePh': 'Zone name (e.g. Taiping)',
    'admin.settings.addZone': '+ Add',
    'admin.settings.save': 'Save Settings',
    'admin.settings.savedToast': 'Booking settings saved.',

    'admin.theme.title': 'Default Theme (Light / Dark)',
    'admin.theme.hint': 'Choose the default appearance for new visitors on the Frontpage and for the Admin panel.',
    'admin.theme.publicLabel': 'Frontpage Default',
    'admin.theme.adminLabel': 'Admin Panel Default',
    'admin.theme.auto': 'Follow Device',
    'admin.theme.light': 'Light Mode',
    'admin.theme.dark': 'Dark Mode',
    'admin.theme.save': 'Save Theme Defaults',
    'admin.theme.savedToast': 'Default themes updated.',

    // Admin — CMS Tabs & Common Actions
    'admin.cms.reorder': 'Reorder',
    'admin.cms.done': 'Done',
    'admin.cms.edit': 'Edit',
    'admin.cms.delete': 'Delete',
    'admin.cms.moveUp': '↑ Move Up',
    'admin.cms.moveDown': '↓ Move Down',
    'admin.cms.addImage': '+ Add image',
    'admin.cms.addScreenshot': '+ Add screenshot',
    'admin.cms.addService': '+ Add service',
    'admin.cms.portfolioHint': 'Tap Edit to update details or set Featured (large tile). Tap Reorder to change display order.',
    'admin.cms.testimonialsHint': 'Upload client review screenshots. Tap Edit to update details, or Reorder to choose which appears first.',
    'admin.cms.servicesHint': 'Items #1–#3 appear as full cards; #4 onwards go into the expandable list. Tap Reorder to move items up or down.',
    'admin.cms.mainServices': 'Main services',
    'admin.cms.addons': 'Add-ons',
    'admin.cms.noteTitle': 'Services note',
    'admin.cms.noteHint': 'Shown under the Services section description.',
    'admin.cms.noteLabel': 'Note',
    'admin.cms.saveNote': 'Save note',
    'admin.cms.toolsTitle': 'Tools',
    'admin.cms.orphansTitle': 'Storage orphans',
    'admin.cms.orphansHint': 'Uploaded files that no longer belong to any item. Deleting them frees space and cannot be undone.',
    'admin.cms.scanOrphans': 'Scan for orphans',
    'admin.cms.deleteOrphans': 'Delete all orphans'
  },

  bm: {
    // Nav & Footer
    'nav.portfolio': 'Portfolio',
    'nav.about': 'Tentang',
    'nav.services': 'Servis',
    'nav.testimonials': 'Testimoni',
    'nav.booking': 'Tempah Slot',
    'nav.contact': 'Hubungi',

    // Hero
    'hero.subtitle': 'Menyerlahkan kecantikan semula jadi anda untuk hari istimewa yang ingin anda rasai dengan penuh yakin.',
    'hero.ctaBook': 'Tempah Slot',
    'hero.ctaPortfolio': 'Lihat Portfolio',

    // Portfolio
    'portfolio.tag': 'Hasil Kerja Terpilih',
    'portfolio.titlePrefix': 'Galeri',
    'portfolio.titleAccent': 'Lookbook',
    'portfolio.desc': 'Koleksi solekan pengantin, editorial, dan kreatif oleh touchbytiha.',

    // About
    'about.tag': 'Tentang Saya',
    'about.titlePrefix': 'Artis',
    'about.titleAccent': 'Di Sebalik Berus',
    'about.p1': 'Saya seorang jurusolek sambilan, dan sejujurnya saya sangat menyukainya. Solekan ialah ruang kreatif saya daripada kesibukan harian — menjadikan setiap sesi bersama pelanggan baharu sentiasa penuh semangat. Matlamat saya ringkas: menyerlahkan versi diri anda yang paling asli dengan sentuhan seri tambahan.',
    'about.p2': 'Sama ada untuk hari perkahwinan, majlis pertunangan, atau gaya soft-glam ringkas, saya sedia membantu. Setiap sesi dilakukan dengan sepenuh hati agar anda melangkah keluar dengan senyuman dan keyakinan.',

    // Services
    'services.tag': 'Pakej Ditawarkan',
    'services.titlePrefix': 'Servis &',
    'services.titleAccent': 'Harga',
    'services.desc': 'Pakej yang disesuaikan untuk setiap majlis. Semua servis termasuk konsultasi ringkas.',
    'services.bookNow': 'Tempah',
    'services.mostPopular': 'Paling Popular',

    // Testimonials
    'testimonials.tag': 'Kisah Sebenar',
    'testimonials.titlePrefix': 'Testimoni',
    'testimonials.titleAccent': 'Pelanggan',
    'testimonials.desc': 'Maklum balas tulen daripada pelanggan sebenar. Tangkap layar perbualan asal.',

    // Contact
    'contact.tag': 'Hubungi Kami',
    'contact.titlePrefix': 'Jom Cipta',
    'contact.titleAccent': 'Sesuatu yang Indah',
    'contact.desc': 'Sedia untuk menempah slot atau ada sebarang pertanyaan? Saya sedia membantu.',
    'contact.hoursLabel': 'Waktu Operasi',
    'contact.hoursValue': 'Sabtu & Ahad: 5:00 AM – 8:00 PM',

    // Footer
    'footer.quickLinks': 'Pautan Pantas',
    'footer.services': 'Servis',
    'footer.connect': 'Hubungi',
    'footer.privacy': 'Dasar Privasi',
    'footer.terms': 'Terma Perkhidmatan',

    // Booking Section
    'booking.titlePrefix': 'Tempah',
    'booking.titleAccent': 'Slot Makeup',
    'booking.leadNote': 'Tempahan dibuka untuk Sabtu & Ahad sahaja (sekurang-kurangnya {days} hari awal, 5:00 AM – 8:00 PM).',
    'booking.step1Title': 'Pilih Tarikh & Masa',
    'booking.step1Desc': 'Pilih tarikh hujung minggu, bilangan pax, dan waktu anda perlu siap.',
    'booking.calPrev': 'Bulan sebelum',
    'booking.calNext': 'Bulan seterusnya',
    'booking.calLegendAvail': 'Boleh ditempah (Sabtu & Ahad)',
    'booking.calLegendExtra': 'Tarikh khas dibuka',
    'booking.calLegendSelected': 'Dipilih',
    'booking.morningChargeNote': 'Nota: Caj awal pagi sebanyak RM10 dikenakan untuk slot siap pukul 7:30 AM.',
    'booking.paxTitle': 'Bilangan Pax',
    'booking.durationNote': 'Anggaran masa makeup ({pax} pax): {duration}',
    'booking.readyByHeading': 'Nak siap pukul berapa?',
    'booking.slotsPickDate': 'Pilih tarikh Sabtu atau Ahad di kalendar untuk lihat slot masa yang tersedia.',
    'booking.slotsLoading': 'Menyemak kekosongan slot…',
    'booking.slotsFullDay': 'Tarikh ini sudah penuh atau tidak tersedia. Sila pilih hujung minggu yang lain.',
    'booking.slotsNoneForPax': 'Tiada slot kosong yang mencukupi untuk {pax} pax pada tarikh ini. Cuba tarikh lain atau kurangkan pax.',
    'booking.schedulePreview': 'Siap pukul {ready} · Anggaran mula makeup: {start} ({duration})',

    'booking.step2Title': 'Maklumat & Pakej',
    'booking.step2Desc': 'Lengkapkan butiran majlis untuk penyediaan quotation rasmi.',
    'booking.stripDate': 'Tarikh',
    'booking.stripTime': 'Siap Pukul',
    'booking.stripPax': 'Pax',
    'booking.notSelected': 'Belum dipilih',
    'booking.paxUnit': '{pax} orang',
    'booking.nameLabel': 'Nama Penuh *',
    'booking.namePlaceholder': 'Contoh: Nurul Aina',
    'booking.phoneLabel': 'No. Telefon (WhatsApp) *',
    'booking.phonePlaceholder': 'Contoh: 011-1234 5678',
    'booking.eventTypeLabel': 'Majlis *',
    'booking.eventTimeLabel': 'Waktu Majlis *',
    'booking.addressLabel': 'Alamat Penuh Lokasi Makeup *',
    'booking.addressPlaceholder': 'No. rumah, jalan, taman & bandar',
    'booking.skinTypeLabel': 'Jenis Kulit',
    'booking.skinPaxMain': 'Pax 1 (Utama)',
    'booking.skinPaxOther': 'Pax {n}',
    'booking.skinSummary': 'Ringkasan: {summary}',
    'booking.serviceLabel': 'Pakej Utama *',
    'booking.transportLabel': 'Kawasan Transport *',
    'booking.transportManual': 'Lain-lain (Kira Manual)',
    'booking.transportManualShort': 'Kira manual',
    'booking.transportManualHint': 'Caj transport untuk kawasan luar akan dikira secara manual dan dimaklumkan oleh Tihah dalam quotation WhatsApp.',
    'booking.addonsLabel': 'Add-on (Pilihan)',
    'booking.addonsEmpty': 'Tiada add-on tambahan buat masa ini.',
    'booking.lensNote': 'Nota: Tempahan Contact Lens memerlukan notis sekurang-kurangnya 1 minggu awal.',

    'booking.summaryTitle': 'Ringkasan Anggaran',
    'booking.summaryTransport': 'Transport ({zone})',
    'booking.summaryTotal': 'Anggaran Total',
    'booking.summaryDeposit': 'Deposit Kunci Slot',
    'booking.summaryBalance': 'Baki Bayaran',
    'booking.tc1': 'Deposit RM{deposit} tidak dikembalikan (non-refundable).',
    'booking.tc2': 'Tarikh & masa tertakluk kepada kelulusan dan kekosongan terkini.',
    'booking.tc3': 'Baki bayaran penuh wajib diselesaikan selewat-lewatnya 1 hari sebelum majlis.',
    'booking.tc4': 'Slot hanya dikunci selepas deposit diterima (first pay, first served).',
    'booking.tcAgree': 'Saya faham dan bersetuju dengan Terma & Syarat di atas.',
    'booking.submitBtn': 'Hantar Permohonan Tempahan',
    'booking.submittingBtn': 'Menghantar permohonan…',
    'booking.askBtn': 'Ada Soalan? WhatsApp Dulu',

    // Validation & Errors
    'booking.errDate': 'Sila pilih tarikh Sabtu atau Ahad (sekurang-kurangnya {days} hari dari hari ini).',
    'booking.errSlot': 'Sila pilih masa "Nak siap pukul berapa" yang tersedia.',
    'booking.errName': 'Sila masukkan nama penuh anda.',
    'booking.errPhone': 'Sila masukkan nombor telefon WhatsApp yang sah.',
    'booking.errAddress': 'Sila masukkan alamat penuh lokasi makeup.',
    'booking.errEventTime': 'Sila masukkan waktu majlis bermula.',
    'booking.errTc': 'Sila tanda kotak persetujuan Terma & Syarat sebelum menghantar tempahan.',
    'booking.errSlotTaken': 'Maaf, slot masa tersebut baru sahaja dikunci. Sila pilih masa lain yang tersedia.',
    'booking.errSubmit': 'Permohonan gagal dihantar buat sementara waktu. Sila cuba lagi atau hubungi Tihah terus melalui WhatsApp.',

    // Success state
    'booking.successTitle': 'Permohonan Diterima!',
    'booking.successNote': 'Slot anda berstatus Pending dan akan dikunci selepas deposit RM{deposit} diterima (first pay, first served). Klik butang di bawah untuk hantar butiran terus ke WhatsApp Tihah.',
    'booking.successWaBtn': 'Hantar Detail ke WhatsApp Tihah',
    'booking.successResetBtn': 'Buat Permohonan Lain',

    // Calendar weekday abbreviations (Mon..Sun)
    'cal.d0': 'Isn', 'cal.d1': 'Sel', 'cal.d2': 'Rab', 'cal.d3': 'Kha',
    'cal.d4': 'Jum', 'cal.d5': 'Sab', 'cal.d6': 'Ahd',

    // Skin types display
    'skin.Normal': 'Normal',
    'skin.Berminyak': 'Berminyak',
    'skin.Kering': 'Kering',
    'skin.Kombinasi': 'Kombinasi',
    'skin.Sensitif': 'Sensitif',

    // Admin — Login & Header
    'admin.loginSub': 'Log masuk untuk mengurus laman web.',
    'admin.email': 'Emel',
    'admin.password': 'Kata Laluan',
    'admin.show': 'Tunjuk',
    'admin.hide': 'Sorok',
    'admin.signIn': 'Log Masuk',
    'admin.signingIn': 'Sedang log masuk…',
    'admin.logout': 'Log Keluar',

    // Admin — Tabs
    'admin.tab.bookings': 'Tempahan',
    'admin.tab.schedule': 'Jadual & Tetapan',
    'admin.tab.portfolio': 'Portfolio',
    'admin.tab.testimonials': 'Testimoni',
    'admin.tab.services': 'Servis',
    'admin.tab.note': 'Nota',
    'admin.tab.tools': 'Alatan',

    // Admin — Bookings Panel
    'admin.bookings.title': 'Tempahan',
    'admin.bookings.addManual': '+ Tambah Manual',
    'admin.bookings.refresh': 'Muat semula tempahan',
    'admin.kpi.pending': 'Perlu Semakan',
    'admin.kpi.week': 'Job Akan Datang',
    'admin.kpi.pax': 'Orang Dimakeup',
    'admin.kpi.paxUnit': 'orang',
    'admin.kpi.deposit': 'Kutipan Deposit',
    'admin.kpi.revenue': 'Jualan Bulan Ini',
    'admin.month.prev': 'Bulan sebelum',
    'admin.month.next': 'Bulan seterusnya',
    'admin.month.history': 'Sejarah',
    'admin.month.onlyThisMonth': 'Bulan ini sahaja',
    'admin.month.allDates': 'Semua tarikh',
    'admin.history.title': 'Sejarah Jualan Bulanan',
    'admin.history.allTime': 'Ringkasan Keseluruhan',
    'admin.history.totalJobs': 'Jumlah Job',
    'admin.history.totalPax': 'Orang Dimakeup',
    'admin.history.totalDeposits': 'Jumlah Deposit',
    'admin.history.totalSales': 'Jumlah Jualan',
    'admin.history.empty': 'Belum ada rekod tempahan Confirmed atau Selesai.',
    'admin.history.rowMeta': '{jobs} job · {pax} orang dimakeup · Deposit {deposits}',

    // Admin — Booking Calendar Card
    'admin.cal.title': 'Kalendar Tempahan',
    'admin.cal.hide': 'Sembunyi',
    'admin.cal.show': 'Tunjuk',
    'admin.cal.legendConfirmed': 'Confirmed',
    'admin.cal.legendPending': 'Pending',
    'admin.cal.legendConflict': 'Bertindih',
    'admin.cal.legendBlocked': 'Cuti',
    'admin.cal.pickHint': 'Tekan mana-mana tarikh dari hari ini ke hadapan untuk lihat butiran pelanggan.',
    'admin.cal.noBookings': 'Tiada tempahan pada tarikh ini.',
    'admin.cal.daySummary': '{jobs} tempahan · {pax} orang',
    'admin.cal.blockedFullDay': 'Tarikh disekat sepanjang hari (Cuti)',
    'admin.cal.extraOpen': 'Tarikh tambahan dibuka ({hours})',
    'admin.cal.addForDate': '+ Tambah Manual tarikh ini',
    'admin.filter.all': 'Semua',
    'admin.filter.pending': 'Pending',
    'admin.filter.confirmed': 'Confirmed',
    'admin.filter.completed': 'Selesai',
    'admin.filter.cancelled': 'Batal',
    'admin.bookings.emptyAll': 'Belum ada permohonan tempahan. Klik "+ Tambah Manual" untuk rekod tempahan WhatsApp/IG.',
    'admin.bookings.emptyFiltered': 'Tiada tempahan berstatus "{status}".',
    'admin.bookings.conflictBadge': 'Slot Bertindih',
    'admin.bookings.readyBy': 'Siap pukul',
    'admin.bookings.paidFull': 'Bayaran penuh selesai',
    'admin.bookings.paidDeposit': 'Deposit {amount} dibayar',
    'admin.bookings.unpaidManual': 'Manual · Belum deposit',
    'admin.bookings.unpaidWeb': 'Website · Belum deposit',
    'admin.bookings.refreshed': 'Senarai tempahan dikemaskini.',

    // Admin — Booking Detail Modal
    'admin.detail.title': 'Maklumat Tempahan',
    'admin.detail.conflictAlert': 'Slot Bertindih: Masa tempahan ini bertindih dengan slot lain yang telah disahkan atau disekat pada tarikh yang sama.',
    'admin.detail.transportFee': 'Caj Transport (RM)',
    'admin.detail.finalTotal': 'Jumlah Akhir (RM)',
    'admin.detail.savePrice': 'Simpan Harga',
    'admin.detail.sendQuotation': 'Hantar Quotation (WhatsApp)',
    'admin.detail.confirmLock': 'Sahkan & Kunci Slot',
    'admin.detail.markCompleted': 'Tandakan Selesai',
    'admin.detail.cancelReject': 'Batal / Tolak',
    'admin.detail.balancePreview': 'Deposit: {deposit} · Baki: {balance}',
    'admin.detail.date': 'Tarikh',
    'admin.detail.event': 'Majlis',
    'admin.detail.phone': 'No. Telefon',
    'admin.detail.address': 'Alamat',
    'admin.detail.eventTime': 'Waktu Majlis',
    'admin.detail.readyBy': 'Siap Pukul',
    'admin.detail.startApprox': 'Mula ~{time}',
    'admin.detail.lockedWindow': 'Slot Dikunci',
    'admin.detail.paxSkin': 'Pax & Kulit',
    'admin.detail.package': 'Pakej Utama',
    'admin.detail.addons': 'Add-ons',
    'admin.detail.none': 'Tiada',
    'admin.detail.transportZone': 'Kawasan Transport',
    'admin.detail.sourcePayment': 'Sumber & Bayaran',
    'admin.detail.paidInFullTag': 'Bayaran penuh',
    'admin.detail.priceSaved': 'Harga & caj transport dikemaskini.',
    'admin.detail.slotConfirmed': 'Slot disahkan & dikunci untuk {name}.',
    'admin.detail.markedCompleted': 'Tempahan {name} ditanda selesai.',
    'admin.detail.cancelled': 'Tempahan dibatalkan & slot dibuka semula.',
    'admin.detail.conflictConfirmTitle': 'Slot bertindih!',
    'admin.detail.conflictConfirmMsg': 'Slot {date} ({start} – {end}) bertindih dengan slot dikunci sedia ada. Teruskan kunci slot ini juga?',
    'admin.detail.conflictConfirmBtn': 'Ya, Kunci Slot',
    'admin.detail.cancelConfirmTitle': 'Batal tempahan ini?',
    'admin.detail.cancelConfirmLocked': 'Membatalkan "{name}" akan membuka semula slot {date} untuk pelanggan lain.',
    'admin.detail.cancelConfirmPending': 'Tandakan permohonan "{name}" sebagai dibatalkan?',
    'admin.detail.cancelConfirmBtn': 'Ya, Batalkan',
    'admin.detail.changeStatus': 'Ubah Status',
    'admin.detail.updateStatus': 'Kemaskini Status',
    'admin.detail.statusUpdated': 'Status dikemaskini kepada {status}.',
    'admin.detail.deletePermanent': 'Padam Rekod Kekal',
    'admin.detail.deleteConfirmTitle': 'Padam rekod secara kekal?',
    'admin.detail.deleteConfirmActive': 'Memadam "{name}" ({code}) tidak boleh diundur. Rekod ini juga akan dikeluarkan daripada jumlah jualan/deposit bulan ini dan slot tarikh akan dibuka semula.',
    'admin.detail.deleteConfirmSimple': 'Padam rekod "{name}" ({code}) secara kekal? Tindakan ini tidak boleh diundur.',
    'admin.detail.deleteConfirmBtn': 'Padam Kekal',
    'admin.detail.deletedToast': 'Rekod tempahan telah dipadam kekal.',

    // Admin — Manual Booking Modal
    'admin.manual.title': 'Tambah Tempahan Manual',
    'admin.manual.name': 'Nama Pelanggan',
    'admin.manual.namePh': 'Nama penuh',
    'admin.manual.date': 'Tarikh Majlis',
    'admin.manual.weekdayHint': 'Nota: Tarikh ini hari bekerja (bukan Sabtu/Ahad).',
    'admin.manual.eventType': 'Jenis Majlis',
    'admin.manual.phone': 'No. Telefon',
    'admin.manual.pax': 'Bilangan Pax',
    'admin.manual.address': 'Alamat Penuh',
    'admin.manual.addressPh': 'Alamat lokasi makeup',
    'admin.manual.eventTime': 'Waktu Majlis',
    'admin.manual.readyBy': 'Nak Siap Pukul',
    'admin.manual.overlapTag': 'Bertindih',
    'admin.manual.skinType': 'Jenis Kulit',
    'admin.manual.skinPh': 'cth: Normal / 2 Berminyak, 1 Sensitif',
    'admin.manual.package': 'Pakej Utama',
    'admin.manual.addons': 'Add-on (pilihan)',
    'admin.manual.transportZone': 'Kawasan Transport',
    'admin.manual.transportFee': 'Caj Transport (RM)',
    'admin.manual.initialStatus': 'Status Awal',
    'admin.manual.statusConfirmed': 'Confirmed (Deposit diterima & terus kunci slot)',
    'admin.manual.statusPending': 'Pending (Belum bayar deposit)',
    'admin.manual.estTotal': 'Anggaran Jumlah',
    'admin.manual.cancel': 'Batal',
    'admin.manual.save': 'Simpan Tempahan',
    'admin.manual.errRequired': 'Sila lengkapkan Nama, Tarikh, No. Telefon, Alamat dan Masa Siap.',
    'admin.manual.savedConfirmed': 'Tempahan manual ditambah & slot dikunci ({code}).',
    'admin.manual.savedPending': 'Tempahan manual ditambah ({code}).',

    // Admin — Schedule & Settings
    'admin.schedule.title': 'Jadual & Tetapan',
    'admin.schedule.blockTitle': 'Sekat Tarikh / Masa',
    'admin.schedule.blockHint': 'Tutup tarikh cuti atau masa tertentu pada hujung minggu supaya pelanggan tidak dapat memilih slot tersebut.',
    'admin.schedule.date': 'Tarikh',
    'admin.schedule.fullDay': 'Sekat sepanjang hari',
    'admin.schedule.timeRange': 'Masa tertentu sahaja',
    'admin.schedule.from': 'Dari',
    'admin.schedule.to': 'Hingga',
    'admin.schedule.label': 'Nota (pilihan)',
    'admin.schedule.labelPh': 'cth: Cuti peribadi / Event luar',
    'admin.schedule.blockBtn': 'Sekat Slot',
    'admin.schedule.activeTitle': 'Slot Dikunci & Sekatan Aktif',
    'admin.schedule.empty': 'Tiada tarikh disekat atau slot dikunci buat masa ini.',
    'admin.schedule.fullDaySub': 'Sekatan sepanjang hari (Cuti / Penuh)',
    'admin.schedule.manualSub': 'Sekatan manual: {label}',
    'admin.schedule.bookingSub': 'Tempahan dikunci: {label}',
    'admin.schedule.badgeBooking': 'Tempahan',
    'admin.schedule.badgeBlocked': 'Disekat',
    'admin.schedule.unblock': 'Buka semula',
    'admin.schedule.view': 'Lihat',
    'admin.schedule.blockedToast': 'Jadual {date} telah disekat.',
    'admin.schedule.unblockedToast': 'Sekatan dibuka semula.',
    'admin.schedule.errRange': 'Masa tamat mesti lebih lewat daripada masa mula.',

    'admin.openDate.title': 'Buka Tarikh Tambahan (Mana-mana Hari)',
    'admin.openDate.hint': 'Buka tarikh hari bekerja atau hujung minggu notis singkat supaya pelanggan boleh terus menempah serta-merta (abaikan notis 7 hari).',
    'admin.openDate.date': 'Tarikh Dibuka',
    'admin.openDate.defaultHours': 'Masa biasa (5:00 AM – 8:00 PM)',
    'admin.openDate.customHours': 'Masa tertentu',
    'admin.openDate.label': 'Nota (pilihan)',
    'admin.openDate.labelPh': 'cth: Cuti umum / Cuti tahunan',
    'admin.openDate.submit': 'Buka Tarikh',
    'admin.openDate.activeTitle': 'Tarikh Tambahan Dibuka',
    'admin.openDate.empty': 'Tiada tarikh tambahan dibuka buat masa ini.',
    'admin.openDate.badge': 'Dibuka',
    'admin.openDate.closeBtn': 'Tutup Tarikh',
    'admin.openDate.openedToast': '{date} kini dibuka untuk tempahan.',
    'admin.openDate.closedToast': 'Tarikh tambahan ditutup semula.',
    'admin.openDate.errPast': 'Sila pilih hari ini atau tarikh akan datang.',

    'admin.quotation.title': 'Templat Quotation WhatsApp',
    'admin.quotation.hint': 'Ubah suai mesej yang dihantar bila anda klik "Hantar Quotation (WhatsApp)". Tekan tag di bawah untuk masukkan maklumat automatik.',
    'admin.quotation.tagsLabel': 'Tekan untuk masukkan medan automatik',
    'admin.quotation.templateLabel': 'Templat Mesej',
    'admin.quotation.previewBtn': 'Pratonton',
    'admin.quotation.hidePreviewBtn': 'Tutup Pratonton',
    'admin.quotation.resetBtn': 'Tetapan Asal',
    'admin.quotation.saveBtn': 'Simpan Templat',
    'admin.quotation.savedToast': 'Templat quotation disimpan.',
    'admin.quotation.resetToast': 'Dipulihkan ke templat asal (klik Simpan Templat untuk kekalkan).',

    'admin.settings.title': 'Tetapan Tempahan',
    'admin.settings.hint': 'Kemas kini nombor WhatsApp, jumlah deposit, tempoh masa makeup, notis awal dan kawasan transport.',
    'admin.settings.whatsapp': 'No. WhatsApp (tanpa +)',
    'admin.settings.deposit': 'Deposit (RM)',
    'admin.settings.leadDays': 'Notis Awal (Hari)',
    'admin.settings.baseHrs': 'Asas 1 Pax (Jam)',
    'admin.settings.extraHrs': '+Pax (Jam)',
    'admin.settings.bufferHrs': 'Buffer Jalan (Jam)',
    'admin.settings.zones': 'Kawasan Transport',
    'admin.settings.zonePh': 'Nama kawasan (cth: Taiping)',
    'admin.settings.addZone': '+ Tambah',
    'admin.settings.save': 'Simpan Tetapan',
    'admin.settings.savedToast': 'Tetapan tempahan disimpan.',

    'admin.theme.title': 'Tema Lalai (Cerah / Gelap)',
    'admin.theme.hint': 'Pilih tema lalai untuk pelawat baru di laman utama (Frontpage) dan untuk panel Admin.',
    'admin.theme.publicLabel': 'Tema Lalai Laman Utama',
    'admin.theme.adminLabel': 'Tema Lalai Panel Admin',
    'admin.theme.auto': 'Ikut Telefon',
    'admin.theme.light': 'Mod Cerah',
    'admin.theme.dark': 'Mod Gelap',
    'admin.theme.save': 'Simpan Tema Lalai',
    'admin.theme.savedToast': 'Tema lalai telah dikemaskini.',

    // Admin — CMS Tabs & Common Actions
    'admin.cms.reorder': 'Susun Semula',
    'admin.cms.done': 'Selesai',
    'admin.cms.edit': 'Edit',
    'admin.cms.delete': 'Padam',
    'admin.cms.moveUp': '↑ Naik Atas',
    'admin.cms.moveDown': '↓ Turun Bawah',
    'admin.cms.addImage': '+ Tambah gambar',
    'admin.cms.addScreenshot': '+ Tambah testimoni',
    'admin.cms.addService': '+ Tambah servis',
    'admin.cms.portfolioHint': 'Tekan Edit untuk kemas kini butiran atau tetapkan Featured (gambar besar). Tekan Susun Semula untuk ubah susunan.',
    'admin.cms.testimonialsHint': 'Muat naik tangkap layar maklum balas pelanggan. Tekan Edit untuk ubah, atau Susun Semula untuk pilih yang keluar dahulu.',
    'admin.cms.servicesHint': 'Item #1–#3 dipaparkan sebagai kad penuh; #4 ke atas masuk dalam senarai lipat. Tekan Susun Semula untuk ubah kedudukan.',
    'admin.cms.mainServices': 'Servis utama',
    'admin.cms.addons': 'Add-on',
    'admin.cms.noteTitle': 'Nota servis',
    'admin.cms.noteHint': 'Dipaparkan di bawah penerangan bahagian Servis.',
    'admin.cms.noteLabel': 'Nota',
    'admin.cms.saveNote': 'Simpan nota',
    'admin.cms.toolsTitle': 'Alatan',
    'admin.cms.orphansTitle': 'Fail gambar terbiar',
    'admin.cms.orphansHint': 'Fail yang dimuat naik tetapi tidak lagi digunakan oleh mana-mana item. Memadamnya menjimatkan ruang storan.',
    'admin.cms.scanOrphans': 'Imbas fail terbiar',
    'admin.cms.deleteOrphans': 'Padam semua fail terbiar'
  }
};

/**
 * Get active language ('en' or 'bm'). Defaults to 'en'.
 * @returns {'en' | 'bm'}
 */
export function getLang() {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === 'en' || stored === 'bm') return stored;
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

/**
 * Translate a key with optional {var} placeholders.
 * @param {string} key
 * @param {Record<string, string|number>} [vars]
 * @param {'en'|'bm'} [langOverride]
 */
export function t(key, vars = {}, langOverride) {
  const lang = langOverride || getLang();
  const table = TRANSLATIONS[lang] || TRANSLATIONS.en;
  let text = table[key] ?? TRANSLATIONS.en[key] ?? key;

  for (const [k, v] of Object.entries(vars)) {
    text = text.replaceAll(`{${k}}`, String(v));
  }
  return text;
}

/**
 * Apply translations to all static DOM nodes with data-i18n attributes.
 * @param {'en' | 'bm'} lang
 */
export function applyTranslations(lang) {
  document.documentElement.lang = lang === 'bm' ? 'ms' : 'en';

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (key) el.textContent = t(key, {}, lang);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.setAttribute('placeholder', t(key, {}, lang));
  });

  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    if (key) el.setAttribute('aria-label', t(key, {}, lang));
  });

  document.querySelectorAll('.lang-toggle').forEach(btn => {
    const isBM = lang === 'bm';
    btn.setAttribute('aria-pressed', String(isBM));
    btn.setAttribute('aria-label', isBM ? 'Switch language to English' : 'Tukar bahasa ke Bahasa Melayu');
    btn.querySelectorAll('[data-lang-opt]').forEach(span => {
      span.classList.toggle('is-active', span.dataset.langOpt === lang);
    });
  });
}

/**
 * Switch language, persist preference, update DOM, and notify dynamic modules.
 * @param {'en' | 'bm'} lang
 */
export function setLang(lang) {
  const next = lang === 'bm' ? 'bm' : 'en';
  try {
    localStorage.setItem(LANG_KEY, next);
  } catch {
    // Ignore storage access errors
  }
  applyTranslations(next);
  window.dispatchEvent(new CustomEvent('touchbytiha:langchange', { detail: { lang: next } }));
}

/**
 * Initialize language system and bind .lang-toggle buttons.
 */
export function initI18n() {
  const current = getLang();
  applyTranslations(current);

  document.querySelectorAll('.lang-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      setLang(getLang() === 'en' ? 'bm' : 'en');
    });
  });
}
