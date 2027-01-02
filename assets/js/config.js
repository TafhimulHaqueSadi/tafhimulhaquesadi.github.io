// Resolve relative to the module, not to the current HTML page.
export const SITE_ROOT = new URL('../../', import.meta.url);
export const ROUTES = Object.freeze(['','education/','experience/','research/','publications/','projects/','achievements/','cv/','contact/']);
export function siteURL(path = '') {
  if (typeof path !== 'string' || /[\\?#]/.test(path) || /^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith('//')) throw new Error('Invalid local path');
  const url = new URL(path.replace(/^\//, ''), SITE_ROOT);
  if (url.origin !== SITE_ROOT.origin || !url.pathname.startsWith(SITE_ROOT.pathname)) throw new Error('Path outside website');
  return url.href;
}
export function currentRoute() {
  const path = location.pathname.slice(SITE_ROOT.pathname.length).replace(/index\.html$/, '').replace(/^\/+|\/+$/g, '');
  return path ? path.split('/')[0] + '/' : '';
}
export function externalURL(value) {
  try { const url = new URL(value); return ['https:', 'mailto:'].includes(url.protocol) ? url.href : null; } catch { return null; }
}
