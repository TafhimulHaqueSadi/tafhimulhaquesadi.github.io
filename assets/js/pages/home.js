import {loadData} from '../data-loader.js';
const biography = document.querySelector('[data-home-biography]');
const interests = document.querySelector('[data-home-interests]');
const skills = document.querySelector('[data-home-skills]');
const node = (tag, cls, text) => {const el=document.createElement(tag); if(cls) el.className=cls; if(text!==undefined) el.textContent=text; return el;};
const index = i => {const el=node('span','academic-index',String(i+1).padStart(2,'0'));el.setAttribute('aria-hidden','true');return el;};
const iconMap = new Map([...interests.children].map(li=>[li.querySelector('.interest-name').textContent,li.querySelector('.interest-icon').cloneNode(true)]));
async function render(){
 const jobs=[loadData('profile').then(p=>{if(Array.isArray(p.biography)&&p.biography.length&&p.biography.every(s=>typeof s==='string'&&s.trim())) biography.replaceChildren(...p.biography.map(s=>node('p','',s)));}),
 loadData('research').then(r=>{if(!Array.isArray(r.interests)||!r.interests.length||!r.interests.every(s=>typeof s==='string'&&s.trim()))return; interests.replaceChildren(...r.interests.map((s,i)=>{const li=node('li','interest-item');const icon=iconMap.get(s)?.cloneNode(true)||node('span','interest-icon','◇');icon.setAttribute('aria-hidden','true');const copy=node('span','interest-copy');copy.append(index(i),node('span','interest-name',s));li.append(icon,copy);return li;}));}),
 loadData('skills').then(g=>{if(!Array.isArray(g)||!g.length||!g.every(x=>typeof x.category==='string'&&Array.isArray(x.items)&&x.items.every(s=>typeof s==='string')))return;skills.replaceChildren(...g.map((x,i)=>{const li=node('li','skill-group');const heading=node('div','skill-group-heading');heading.append(index(i),node('h3','skill-group-title',x.category));const list=node('ul','skill-list');list.append(...x.items.map(s=>node('li','skill-item',s)));li.append(heading,list);return li;}));})];
 const results=await Promise.allSettled(jobs);results.filter(x=>x.status==='rejected').forEach(x=>console.warn('Homepage data fallback retained',x.reason));
 document.documentElement.dataset.homeReady='true';
}
render();
