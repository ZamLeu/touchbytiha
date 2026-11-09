# touchbytiha — Makeup Artist Portfolio & CMS

A responsive, high-performance web portfolio and lightweight content management system (CMS) designed for a professional makeup artist and beauty studio.

Built with modern vanilla web technologies and powered by Firebase Realtime Database, Firebase Storage, and Firebase Authentication.

---

## 🌟 Highlights & Features

- **Dynamic Portfolio Gallery**: Filterable, responsive grid showcasing bridal, editorial, and event looks with lazy-loading and an interactive lightbox.
- **Custom Client CMS (`/admin`)**: A password-protected administrative portal enabling the business owner to update service listings, manage testimonials, and upload portfolio images directly to cloud storage without touching code.
- **Interactive Gestures & Motion**: Touch/drag-enabled carousel for client testimonials and smooth micro-interactions.
- **Zero-Build Architecture**: Built purely with native ES6+ JavaScript modules and standard browser APIs — fast to load, easy to inspect, and requires no build pipeline or bundlers.
- **Secure Cloud Integration**: Granular Firebase Security Rules ensuring public read access for visitors while restricting all write and upload operations strictly to authenticated admin users.
- **Responsive & Accessible**: Mobile-first design, fluid typography with custom CSS design tokens, and system-level dark mode detection.

---

## 🛠 Tech Stack

- **Frontend**: HTML5, CSS3 (Modular CSS, Design Tokens, BEM conventions), Vanilla JavaScript (ES6+ Modules)
- **Backend & Cloud**: Firebase Realtime Database, Firebase Cloud Storage, Firebase Authentication
- **Typography & Assets**: DM Sans, Google Fonts CDN

---

## 📂 Project Structure

```text
touchbytiha/
├── admin/                 # Admin CMS dashboard
│   └── index.html         # Content management interface
├── css/                   # Modular stylesheet architecture
│   ├── components/        # Component-specific styles (hero, portfolio, etc.)
│   ├── base.css           # Base typography & elements
│   ├── index.css          # Main stylesheet entry point
│   ├── tokens.css         # CSS custom properties / theme variables
│   └── reset.css          # Modern CSS reset
├── data/                  # Initial fallback & seed data
│   ├── portfolio.json     # Portfolio items schema
│   ├── services.json      # Service packages & pricing
│   └── testimonials.json  # Client reviews
├── images/                # Local static assets & portfolio imagery
├── js/                    # Application logic
│   ├── admin/             # CMS authentication & store controllers
│   ├── modules/           # Feature modules (gallery, animations, carousel)
│   ├── utils/             # DOM & motion helpers
│   ├── app.js             # Main client application entry point
│   └── firebase-config.js # Public Firebase configuration
├── scripts/               # Admin migration & database seed utilities
├── database.rules.json    # Realtime Database security rules
├── storage.rules          # Firebase Storage access rules
├── firebase.json          # Firebase Hosting configuration
└── index.html             # Main public portfolio landing page
```

---

## 🔒 Security Architecture

1. **Client-Side Firebase Keys**: Firebase client configuration (`apiKey`, `projectId`, etc.) in `firebase-config.js` is public by design for browser-based Firebase apps.
2. **Access Control**: Database and storage write access are enforced server-side via [database.rules.json](database.rules.json) and [storage.rules](storage.rules), strictly validating authenticated `auth.uid` against the designated admin account.
3. **Restricted Sign-ups**: New user registration is disabled in Firebase Authentication settings to prevent unauthorized accounts.

---

## 🚀 Local Development

Because this project uses native ES modules without build tooling, it can be served using any local HTTP server:

```bash
# Using Python
python -m http.server 8000

# Or using Node.js (npx)
npx serve .
```

Open `http://localhost:8000` in your browser.

---

## 📄 License

Created for touchbytiha. All rights reserved.
