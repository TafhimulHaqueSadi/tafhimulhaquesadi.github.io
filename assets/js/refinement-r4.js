// Progressive enhancement: native details and result tables work without JavaScript.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
for(const d of document.querySelectorAll('.r4-more')){
 const body=d.querySelector('.r4-detail-body');
 d.addEventListener('toggle',()=>{if(d.open&&!reduced.matches&&body.animate)body.animate([{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});});
}
// Generate selectable percentage charts directly from the displayed verified tables.
for(const table of document.querySelectorAll('.rw-work table,.pr-work table')){
 const headers=[...table.querySelectorAll('thead th')].map(t=>t.textContent.trim());
 const columns=headers.map((h,i)=>({h,i})).filter(c=>c.i>0&&c.h.includes('(%)'));
 const rows=[...table.querySelectorAll('tbody tr')].map(r=>[...r.cells].map(c=>c.textContent.trim()));
 if(!columns.length||!rows.length||rows.some(r=>columns.some(c=>!Number.isFinite(parseFloat(r[c.i])))))continue;
 const panel=document.createElement('section');panel.className='r4-metrics';panel.setAttribute('aria-label','Interactive results comparison');
 const field=document.createElement('fieldset');const legend=document.createElement('legend');legend.textContent='Compare reported results';field.append(legend);const options=document.createElement('div');options.className='r4-options';field.append(options);panel.append(field);
 const plot=document.createElement('div');plot.setAttribute('aria-live','polite');panel.append(plot);const note=document.createElement('p');note.className='r4-scale';note.textContent='Scale: 0–100%. Values from the table below.';panel.append(note);
 function render(col){for(const b of options.children)b.setAttribute('aria-pressed',String(b.dataset.column===String(col.i)));plot.replaceChildren();for(const row of rows){const line=document.createElement('div');line.className='r4-bar-row';const name=document.createElement('span');name.textContent=row[0];const track=document.createElement('div');track.className='r4-track';track.setAttribute('aria-hidden','true');const fill=document.createElement('i');fill.style.setProperty('--value',`${Math.max(0,Math.min(100,parseFloat(row[col.i])))}%`);track.append(fill);const output=document.createElement('output');output.textContent=parseFloat(row[col.i]).toFixed(2)+'%';output.title=row[col.i];line.append(name,track,output);plot.append(line);}}
 for(const c of columns){const b=document.createElement('button');b.type='button';b.dataset.column=c.i;b.textContent=c.h.replace('(%)','').trim();b.addEventListener('click',()=>render(c));options.append(b);}render(columns[0]);
 const wrap=table.parentElement;const old=wrap.previousElementSibling;if(old?.matches('.rw-chart,.pr-chart'))old.hidden=true;wrap.before(panel);
}
