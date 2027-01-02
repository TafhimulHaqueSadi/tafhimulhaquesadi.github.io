import {loadData} from '../data-loader.js';
import {siteURL, externalURL} from '../config.js';
// Keep the reviewed static technical narrative available without JavaScript.
// Update public metadata only; never display private report links.
async function initializeProjects() {
  const [records,manifest] = await Promise.all([loadData('projects'),loadData('asset-manifest')]);
  if (!Array.isArray(records) || !Array.isArray(manifest)) return;
  const approved = new Set(manifest.filter(item => item.release === 'public').map(item => item.path.replace(/^\//,'')));
  for (const article of document.querySelectorAll('[data-project]')) {
    const record = records.find(item => item.id === article.dataset.project);
    if (!record) continue;
    if (typeof record.title === 'string') article.querySelector('[data-project-title]').textContent = record.title;
    if (Array.isArray(record.tools)) {
      const list = article.querySelector('[data-project-tools]');
      list.replaceChildren(...record.tools.filter(t=>typeof t==='string').map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));
    }
    for (const [selector,key] of [['[data-project-repo]','repository'],['[data-project-dataset]','datasetUrl']]) {
      const link=article.querySelector(selector);if(!link)continue;
      const url=externalURL(record[key]); if(url && url.startsWith('https:')) link.href=url;else link.hidden=true;
    }
    const figure=article.querySelector('[data-project-figure]');
    if (figure && typeof record.image==='string' && approved.has(record.image.replace(/^\//,''))) {
      const url=siteURL(record.image);figure.querySelector('img').src=url;figure.querySelectorAll('a').forEach(a=>a.href=url);
    } else if (figure) figure.hidden=true;
    // Reserved detail pages are not linked until actual HTML exists.
    const detail=article.querySelector('[data-project-detail]');
    if(detail && typeof record.detailPage==='string' && /^projects\/[a-z0-9-]+\/$/.test(record.detailPage)) {
      try {const url=siteURL(record.detailPage);const response=await fetch(url,{credentials:'same-origin'});if(response.ok){const doc=new DOMParser().parseFromString(await response.text(),'text/html');if(doc.querySelector('main h1') && doc.querySelector('main').textContent.trim().length>80){detail.href=url;detail.hidden=false;}}}catch{ /* retain hidden link */ }
    }
  }
}
initializeProjects().catch(error=>console.warn('Project metadata unavailable; reviewed static content retained.',error));
