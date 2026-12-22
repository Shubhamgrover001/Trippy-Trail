/*
 * Light / dark theme button. The choice is saved in this browser only.
 * The first theme is set by the small inline script in index.html, before the page is drawn.
 */
(() => {
  'use strict';
  const { $, $$ } = window.Trippy;
  const STORAGE_KEY = 'trippy-trail:theme:v1';
  const root = document.documentElement;
  const buttons = $$('[data-theme-toggle]');
  const deviceIsDark = window.matchMedia('(prefers-color-scheme: dark)');
  // "system" can no longer be picked, but visitors who saved it earlier still follow their device.
  let preference = 'light';

  function themeFor(value) {
    if (value === 'system') return deviceIsDark.matches ? 'dark' : 'light';
    return value;
  }
  function describe(theme) {
    const dark = theme === 'dark';
    root.style.colorScheme = theme;
    $('meta[name="theme-color"]').content = dark ? '#0f1f18' : '#f6f7f3';
    buttons.forEach(button => {
      button.setAttribute('aria-label', dark ? 'Dark theme on. Switch to light theme' : 'Light theme on. Switch to dark theme');
      button.title = dark ? 'Dark theme (click for light)' : 'Light theme (click for dark)';
    });
  }
  function apply(value) {
    preference = ['light', 'dark', 'system'].includes(value) ? value : 'light';
    const theme = themeFor(preference);
    root.dataset.theme = theme;
    root.dataset.themePreference = preference;
    describe(theme);
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    preference = theme;
    // theme-scene.js plays the animation and calls the function when the new theme should appear.
    window.TrippyThemeScene(theme, () => { root.dataset.theme = theme; });
    root.dataset.themePreference = theme;
    describe(theme);
    try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* The theme still applies for this visit. */ }
  }));
  deviceIsDark.addEventListener('change', () => { if (preference === 'system') apply('system'); });
  // Follow a change made in another tab.
  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY || event.key === null) apply(event.newValue);
  });

  apply(root.dataset.themePreference);
})();
