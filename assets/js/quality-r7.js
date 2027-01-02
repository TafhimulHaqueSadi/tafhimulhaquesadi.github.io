// Fit the full profile, rather than creating a nested scrolling pane.
export function initializeQuality(){
 const header=document.querySelector('.r7-header');
 const sidebar=document.querySelector('.r1-layout > .profile-sidebar');
 const mobile=matchMedia('(max-width:767px)');
 let queued=false;
 function measure(){
  queued=false;
  const height=header?.getBoundingClientRect().height||0;
  if(height>0)document.documentElement.style.setProperty('--r7-header-size',`${Math.ceil(height)}px`);
  if(sidebar)sidebar.dataset.r7Sticky=String(!mobile.matches && sidebar.getBoundingClientRect().height+height+32<=innerHeight);
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(measure);}}
 if(typeof ResizeObserver==='function'){
  const observer=new ResizeObserver(schedule);
  if(header)observer.observe(header);if(sidebar)observer.observe(sidebar);
 }
 window.addEventListener('resize',schedule,{passive:true});document.fonts?.ready.then(schedule);schedule();
 // External links are not forced into a new tab; links that opt into one are isolated.
 for(const a of document.querySelectorAll('a[target="_blank"]'))a.rel=[...new Set((a.rel+' noopener').trim().split(/\s+/))].join(' ');
}
