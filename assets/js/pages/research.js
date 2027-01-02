import {loadData} from '../data-loader.js';
import {siteURL} from '../config.js';
async function init(){
 try{
 const [pubs,manifest]=await Promise.all(['publications','asset-manifest'].map(loadData));
 const approved=new Set(manifest.filter(x=>x.release==='public').map(x=>x.path.replace(/^\//,'')));
 for(const node of document.querySelectorAll('[data-publication]')){if(!pubs.some(p=>p.id===node.dataset.publication&&p.publicVisible===true&&p.requiresPublicationApproval===false))node.hidden=true;}
 const docs=[['assets/documents/thesis/Thesis_Poster1.pdf','Original thesis poster PDF'],['assets/documents/achievements/best-thesis-poster.pdf','Award certificate']];
 for(const [path,label] of docs){if(approved.has(path)){const a=document.createElement('a');a.href=siteURL(path);a.textContent=label;document.querySelector('[data-approved-docs]').append(a);}}
 for(const [path,label] of [['assets/images/thesis/poster_presentation.webp','Poster presentation'],['assets/images/thesis/poster_award_receiving.webp','Award receiving photograph']]){if(approved.has(path)){const f=document.createElement('figure');f.className='res-figure';const a=document.createElement('a');a.href=siteURL(path);const i=document.createElement('img');i.src=a.href;i.alt=label;i.loading='lazy';a.append(i);const c=document.createElement('figcaption');c.textContent=label;f.append(a,c);document.querySelector('[data-thesis-gallery]').append(f);}}
 }catch(e){console.warn('Approved supplementary assets unavailable',e);}
 for(const a of document.querySelectorAll('[data-detail]')){try{const r=await fetch(a.href);if(r.ok&&/<main[\s>]/i.test(await r.text()))a.hidden=false;}catch{}}
}
init();
