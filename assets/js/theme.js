const KEY = 'academic-site-theme';
function saved() { try { return localStorage.getItem(KEY); } catch { return null; } }
export function applyTheme(value) {
  const theme = value === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.querySelectorAll('[data-theme-toggle]').forEach(button => {
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    button.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    button.querySelectorAll('[data-theme-icon]').forEach(icon => { icon.hidden = icon.dataset.themeIcon !== theme; });
  });
}
export function initializeTheme() { applyTheme(saved() === 'dark' ? 'dark' : 'light'); }
export function bindTheme() {
  applyTheme(document.documentElement.dataset.theme);
  document.querySelectorAll('[data-theme-toggle]').forEach(button => {
    button.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, next); } catch { /* Current page still works. */ }
      button.classList.remove('r2-theme-pulse');
      applyTheme(next);
      void button.offsetWidth; button.classList.add('r2-theme-pulse');
    });
  });
  window.addEventListener('storage', event => { if (event.key === KEY || event.key === null) initializeTheme(); });
}
