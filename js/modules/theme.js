/**
 * touchbytiha — Theme Manager
 * Supports separate Light/Dark preferences for 'public' and 'admin',
 * plus Admin-configured default themes ('auto' | 'light' | 'dark').
 */

let activeScope = 'public';

function overrideKey(scope = activeScope) {
  return `touchbytiha-theme-${scope}`;
}

function defaultCacheKey(scope = activeScope) {
  return `touchbytiha-default-theme-${scope}`;
}

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private mode errors
  }
}

/**
 * Resolve effective theme ('light' | 'dark') for a scope:
 *   1. Explicit user toggle on this device (`touchbytiha-theme-{scope}`)
 *   2. Admin-configured default (`touchbytiha-default-theme-{scope}`)
 *   3. Device/OS system preference (`prefers-color-scheme`)
 * @param {'public'|'admin'} [scope]
 * @returns {'light' | 'dark'}
 */
function getTheme(scope = activeScope) {
  const manual = readStorage(overrideKey(scope));
  if (manual === 'light' || manual === 'dark') return manual;

  const siteDefault = readStorage(defaultCacheKey(scope));
  if (siteDefault === 'light' || siteDefault === 'dark') return siteDefault;

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Apply theme to the document
 * @param {'light' | 'dark'} theme
 */
function applyTheme(theme) {
  const html = document.documentElement;
  const toggle = document.querySelector('.theme-toggle');

  html.setAttribute('data-theme', theme);

  if (toggle) {
    toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    toggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
  }
}

/**
 * Toggle between light and dark themes for the active scope.
 */
function toggleTheme() {
  const current = getTheme(activeScope);
  const next = current === 'dark' ? 'light' : 'dark';
  writeStorage(overrideKey(activeScope), next);
  applyTheme(next);
}

/**
 * Persist and apply Admin's remote default theme ('auto' | 'light' | 'dark').
 * Only overrides the current display if the visitor hasn't manually toggled,
 * OR when `forcePreview` is true (e.g., Admin just changed the default).
 *
 * @param {'auto'|'light'|'dark'} defaultTheme
 * @param {{scope?: 'public'|'admin', forcePreview?: boolean}} [options]
 */
export function applySiteDefaultTheme(defaultTheme, { scope = activeScope, forcePreview = false } = {}) {
  const valid = defaultTheme === 'light' || defaultTheme === 'dark' ? defaultTheme : 'auto';
  writeStorage(defaultCacheKey(scope), valid);

  if (forcePreview) {
    writeStorage(overrideKey(scope), null);
  }

  if (scope === activeScope) {
    applyTheme(getTheme(scope));
  }
}

/**
 * Initialize theme system
 * @param {{scope?: 'public'|'admin'}} [options]
 */
export function initTheme({ scope = 'public' } = {}) {
  activeScope = scope === 'admin' ? 'admin' : 'public';
  applyTheme(getTheme(activeScope));

  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', toggleTheme);
  }

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    applyTheme(getTheme(activeScope));
  });
}
