import {siteURL, externalURL, ROUTES} from './config.js';
import {loadData} from './data-loader.js';
const allowed = new Set(['header','footer','profile-sidebar']);
export async function loadComponents() {
  return Promise.allSettled([...document.querySelectorAll('[data-component]')].map(async host => {
    const name = host.dataset.component;
    if (!allowed.has(name)) throw new Error('Unknown component');
    try {
      const response = await fetch(siteURL(`components/${name}.html`), {credentials:'same-origin'});
      if (!response.ok) throw new Error(`Component ${name}: HTTP ${response.status}`);
      const template = document.createElement('template');
      template.innerHTML = await response.text(); // repository-owned HTML fragments only
      template.content.querySelectorAll('[data-site-link]').forEach(link => link.href = siteURL(link.dataset.siteLink));
      template.content.querySelectorAll('[data-r8-footer-icon]').forEach(img => img.src = siteURL('favicon.svg'));
      host.replaceChildren(template.content);
      host.querySelectorAll('[data-current-year]').forEach(node => node.textContent = new Date().getFullYear());
    } catch (error) {
      const message = document.createElement('p'); message.textContent = 'This component could not be loaded.'; if(host.children.length)throw error; host.replaceChildren(message);
      if (name === 'header') {
        const nav = document.createElement('nav'); nav.setAttribute('aria-label','Fallback navigation');
        for (const route of ROUTES) {
          const link = document.createElement('a'); link.href = siteURL(route); link.textContent = route ? route[0].toUpperCase()+route.slice(1,-1) : 'Home';
          nav.append(link, document.createTextNode(' '));
        }
        host.append(nav);
      }
      throw error;
    }
  }));
}
const socialIcons = {
  "google-scholar": '<path fill="currentColor" stroke="none" d="M12 2 0 10l12 8 12-8z"/><circle cx="12" cy="17" r="6.5" fill="currentColor" stroke="var(--color-bg)" stroke-width="1.4"/>',
  "researchgate": '<path d="M4 21V3h6a5 5 0 0 1 0 10H4m6 0 5 8M22 6a3.5 3.5 0 1 0-1 4V7h-3" stroke-width="1.8"/>',
  "orcid": '<circle cx="12" cy="12" r="11" fill="currentColor" stroke="none"/><g stroke="#fff" stroke-width="1.7"><path d="M7 10v7m4-7h2a3.5 3.5 0 0 1 0 7h-2z"/><circle cx="7" cy="7" r=".8" fill="#fff" stroke="none"/></g>',
  "amirl": '<path d="M9 3h6m-5 0v7l-6 9a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M7 15h10"/>',
  "github": "<path fill=\"currentColor\" stroke=\"none\" d=\"M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.64 0c2.15-1.45 3.1-1.15 3.1-1.15.62 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.32-2.63 5.28-5.14 5.56.4.35.76 1.03.76 2.08v3.1c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z\"/>",
  "linkedin": '<rect x="1" y="1" width="22" height="22" rx="2" fill="currentColor" stroke="none"/><g stroke="var(--color-bg)" stroke-width="2.5"><path d="M7 11v7M12 18v-7m0 2c0-3 5-3 5 0v5"/><circle cx="7" cy="7" r="1.4" fill="var(--color-bg)" stroke="none"/></g>',
  "email": '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>'
};
function socialIcon(id) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  for (const [key,value] of Object.entries({class:"icon social-icon",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":"1.6","stroke-linecap":"round","stroke-linejoin":"round","aria-hidden":"true",focusable:"false"})) svg.setAttribute(key,value);
  svg.innerHTML = Object.hasOwn(socialIcons,id) ? socialIcons[id] : '<path d="M7 17 17 7M7 7h10v10"/>'; // static repository-owned SVG only
  return svg;
}
export async function initializeProfile() {
  const host = document.querySelector('[data-profile-content]');
  if (!host) return;
  const status = host.querySelector('[data-profile-status]');
  try {
    const profile = await loadData('profile');
    host.querySelectorAll('[data-profile]').forEach(node => { if(typeof profile[node.dataset.profile] === 'string')node.textContent=profile[node.dataset.profile]; });
    const image = host.querySelector('[data-profile-portrait]');
    if (image && profile.portrait) {
      image.alt = `Portrait of ${profile.name}`;
      image.addEventListener('load', () => {host.querySelector('[data-portrait-frame]').hidden = false;}, {once:true});
      image.addEventListener('error', () => {host.querySelector('[data-portrait-frame]').hidden = true;}, {once:true});
      if(image.src!==siteURL(profile.portrait))image.src=siteURL(profile.portrait);
      if(image.complete&&image.naturalWidth)host.querySelector('[data-portrait-frame]').hidden=false;
    }
    if (profile.cvRequiresPrivacyReview === false && typeof profile.cv === 'string' && profile.cv.startsWith('assets/documents/cv/') && profile.cv.endsWith('.pdf')) {
      const cv = host.querySelector('[data-cv-download]');
      const url = siteURL(profile.cv);
      const response = await fetch(url, {method:'HEAD'}).catch(() => null);
      if (cv && response?.ok && response.headers.get('content-type')?.toLowerCase().includes('application/pdf')) { cv.href = url; cv.download = ''; cv.hidden = false; }
    }
    const socials = await loadData('socials');
    const list = host.querySelector('[data-social-list]');
    const items=[];
    if(!Array.isArray(socials))throw new Error('Invalid social records');
    for (const record of socials) {
      const url = externalURL(record.url);
      if (!url || typeof record.name !== 'string') continue;
      const li = document.createElement('li');
      const link = document.createElement('a'); link.className = 'social-link'; link.dataset.platform = record.id; link.href = url;
      const mark = socialIcon(record.id);
      const label = document.createElement('span'); label.textContent = record.name;
      const arrow = document.createElement('span'); arrow.className = 'r2-social-arrow'; arrow.setAttribute('aria-hidden','true'); arrow.textContent = '↗';
      link.append(mark, label, arrow); li.append(link); items.push(li);
    }
    if(list&&items.length)list.replaceChildren(...items);
  } catch (error) { if(status)status.textContent = 'Some profile information could not be loaded.'; console.warn(error); }
  finally { host.setAttribute('aria-busy','false'); }
}
