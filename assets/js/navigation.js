import {currentRoute} from './config.js';
export function initializeNavigation() {
  const header=document.querySelector('[data-header]'); if(!header)return;
  const nav=header.querySelector('.site-nav'), toggle=header.querySelector('[data-menu-toggle]');
  const list=nav?.querySelector('.nav-list'); if(!nav||!list||!toggle||nav.dataset.r7Ready)return; nav.dataset.r7Ready='true';
  const mobile=matchMedia('(max-width: 1100px)');
  const links=[...nav.querySelectorAll('[data-route]')];
  const active=links.find(a=>a.dataset.route===currentRoute());
  links.forEach(a=>a===active?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const beam=document.createElement('span'); beam.className='r2-spotlight'; beam.setAttribute('aria-hidden','true'); nav.prepend(beam);
  function move(link, immediate=false){
    if(!link||mobile.matches){beam.style.opacity='0';return;}
    const a=link.getBoundingClientRect(), b=nav.getBoundingClientRect();
    if(immediate)beam.classList.add('r2-no-transition');
    beam.style.setProperty('--spot-x',`${a.left-b.left}px`);beam.style.setProperty('--spot-w',`${a.width}px`);beam.style.opacity='1';
    if(immediate){beam.getBoundingClientRect();beam.classList.remove('r2-no-transition');}
  }
  links.forEach(a=>{a.addEventListener('pointerenter',()=>move(a));a.addEventListener('focus',()=>move(a));});
  nav.addEventListener('pointerleave',()=>move(active));nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))move(active);});
  function setOpen(open,restore=false){nav.classList.toggle('is-open',open);nav.inert=mobile.matches&&!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');if(restore)toggle.focus();}
  toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('is-open'))setOpen(false,true);});
  document.addEventListener('click',e=>{if(!header.contains(e.target)&&nav.classList.contains('is-open'))setOpen(false,nav.contains(document.activeElement));});
  nav.addEventListener('click',e=>{if(mobile.matches&&e.target.closest('a'))setOpen(false);});
  mobile.addEventListener('change',()=>{setOpen(false,mobile.matches&&nav.contains(document.activeElement));move(active,true);});
  document.documentElement.classList.add('js');setOpen(false);move(active,true);
  if(typeof ResizeObserver==='function'){const resize=new ResizeObserver(()=>move(active,true));resize.observe(list);}else window.addEventListener('resize',()=>move(active,true));document.fonts?.ready.then(()=>move(active,true));
  const scroll=()=>header.classList.toggle('is-scrolled',window.scrollY>8);window.addEventListener('scroll',scroll,{passive:true});scroll();
}
