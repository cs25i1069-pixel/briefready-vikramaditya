const $=s=>document.querySelector(s),el=id=>document.getElementById(id),safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const examples=['Build a modern website for my bakery with a menu page and contact form. It should work on mobile. I need it ASAP.','Build a three-page website with a contact form and a gallery. Deliver by 15 March 2027. We will provide all photos and text. Budget ₹45,000. Deploy on Netlify. Accepted when the form sends an email and the gallery loads on mobile.','Create an online store with a shopping cart and payment gateway. Deliver by 20 May 2027. Launch on 28 May 2027. Maybe add login. No newsletter. Keep the design simple.'];
const source=el('source'),box=el('view'),tabs={review:'Evidence',brief:'Brief',check:'Checklist',questions:'Questions'};
let src='',rows=[],tab='review',draft={},stale={},timer,showAll=false;
function toast(s){el('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>el('toast').textContent='',3200)}
const dirty=()=>Object.keys(draft).length||rows.some(r=>r.note||r.na);
function refresh(){
 el('length').textContent=source.value.length+' / 8,000';
 const changed=source.value!==src;
 el('dirty').textContent=changed?'Reanalyse to review this message. Previous results are hidden.':'';
 el('results').hidden=el('score').hidden=changed;
 el('run').disabled=!source.value.trim()
}
function start(s){
 if(dirty()&&!confirm('Replace this review and its edits? Download first if you need a copy.'))return;
 src=source.value=s;rows=examine(src);draft={};stale={};tab='review';showAll=false;refresh();draw()
}
function score(){
 const {score,got,total,critical}=measure(rows);
 el('score').innerHTML=`<div class="spread"><div><div class="label">BriefScore</div><strong>${score??'—'}</strong> / 100<p>${got} of ${total} applicable points</p></div><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="46" fill="none" stroke="#42655a" stroke-width="10"/><circle cx="55" cy="55" r="46" fill="none" stroke="#d7fa8a" stroke-width="10" pathLength="100" stroke-dasharray="${score||0} 100" transform="rotate(-90 55 55)" stroke-linecap="round"/><path d="M39 55l11 11 22-25" stroke="#fff" stroke-width="4" fill="none"/></svg></div><div class="sub">${critical.length?'Resolve first · '+critical.join(', '):total?'Review with your client before sign-off.':'No applicable weighted fields.'}</div><details><summary style="color:white">How this score works</summary><small>Confirmed and reviewer-resolved fields earn full weight. Excluded fields leave the denominator. Design, project type and other constraints are advisory.</small>${rows.filter(r=>r.w).map(r=>'<div class="spread"><small>'+r.name+'</small><small>'+stateOf(r)+' · '+r.w+' pts</small></div>').join('')}</details>`
}
function draw(){
 score();el('nav').innerHTML=Object.entries(tabs).map(([k,v])=>`<button class="${tab===k?'active':''}" data-tab="${k}">${v}${stale[k]?' *':''}</button>`).join('');
 if(tab==='review'){
 const visible=rows.filter(r=>r.w||r.hits.length||r.note||r.na).sort((a,b)=>(b.id===9)-(a.id===9));
 box.innerHTML=`<div class="spread"><h2>EvidenceGuard</h2><button id="save">Download review ↓</button></div><p class="muted">Select a quote to locate it in the request. Check each match before sharing.</p>`+visible.map(r=>`<article class="block"><div class="spread"><h3>${r.name}</h3><span class="pill ${stateOf(r)}">${stateOf(r)}</span></div>
 ${r.hits.map((hit,i)=>`<button class="quote" data-quote="${r.id},${i}">“${safe(hit.quote)}” ↗</button>${hit.why?'<small>'+hit.why+'</small>':''}`).join('')||'<small>No matching evidence found.</small>'}
 ${r.note&&!r.na?'<p style="overflow-wrap:anywhere">Reviewer · '+safe(r.note)+'</p>':''}
 ${!r.na&&['Unclear','Missing'].includes(stateOf(r))?'<p class="muted">'+r.q+'</p>':''}
 <details><summary>Review decision</summary><label>Reviewer clarification<input type="text" placeholder="Enter an agreed correction" id="note${r.id}" maxlength="500" value="${safe(r.note)}"></label><label><input type="checkbox" id="na${r.id}" ${r.na?'checked':''}> Not applicable</label><button class="go" data-update="${r.id}">Apply decision</button></details></article>`).join('');
 return
 }
 const out=outputs(src,rows),value=draft[tab]??out[tab];
 box.innerHTML=`<div class="spread"><h2>${tab==='questions'?'QuestionIQ':tab==='check'?'Deliverables':'Project brief'}</h2><button class="go" id="copy">Copy ${tabs[tab].toLowerCase()}</button></div>
 ${stale[tab]?'<div class="warn">Evidence changed. Your edits are preserved. Regenerate to use the new evidence.</div>':''}
 ${tab==='questions'&&draft[tab]===undefined&&!showAll&&out.ask.length?'<p class="muted">Highest priority first · '+out.ask.length+' open</p>'+out.ask.slice(0,5).map((q,i)=>'<div class="ask"><b>0'+(i+1)+'</b>'+safe(q.text)+'</div>').join('')+'<button class="split" id="all">Edit all '+out.ask.length+' questions</button>':'<label>Editable draft · changes stay in this tab</label><textarea aria-label="Editable draft" id="writing">'+safe(value)+'</textarea>'}
 <div class="spread"><button id="save">Download review ↓</button><button id="regen">Regenerate</button></div><small class="split">Copy includes the full current '+tabs[tab].toLowerCase()+'. Only the evidence review changes BriefScore.</small>`
}
document.addEventListener('click',async e=>{
 const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.example!==undefined){if(source.value!==src&&!confirm('Replace your unanalysed text?'))return;start(examples[+d.example])}
 if(t.id==='run'&&source.value.trim()){start(source.value);if(innerWidth<=820&&!el('results').hidden)el('results').scrollIntoView()}
 if(t.id==='reset'){if(confirm('Clear this request and all edits?')){src=source.value='';rows=[];draft={};refresh();el('results').hidden=el('score').hidden=true;source.focus()}}
 if(t.id==='guide')$('dialog').showModal();
 if(t.id==='mask'){source.value=source.value.replace(/[\w.+-]+@[\w.-]+\.\w+/g,'[email]').replace(/(?:\+?\d[ ()-]*){10,15}/g,'[phone] ');refresh();toast('Check the masked text before analysis.')}
 if(d.tab){tab=d.tab;draw()}
 if(d.quote){const [id,i]=d.quote.split(','),h=rows[id].hits[i];source.focus();source.setSelectionRange(h.start,h.start+h.quote.length);source.scrollIntoView({block:'center'})}
 if(d.update){const r=rows[d.update];r.note=el('note'+r.id).value.trim();r.na=el('na'+r.id).checked;Object.keys(draft).forEach(k=>stale[k]=true);draw();toast('Review updated')}
 if(t.id==='all'){showAll=true;draw()}
 if(t.id==='regen'&&(draft[tab]===undefined||confirm('Replace manual edits with the latest review?'))){delete draft[tab];delete stale[tab];draw()}
 if(t.id==='copy'){try{await navigator.clipboard.writeText(draft[tab]??outputs(src,rows)[tab]);toast('Copied')}catch{showAll=true;draw();el('writing').select();toast('Selection ready. Use Ctrl+C or ⌘C.')}}
 if(t.id==='save'){
 const out=outputs(src,rows);
 const doc=['BRIEFREADY • '+(measure(rows).score??'—')+'/100',...['brief','check','questions'].map(k=>tabs[k].toUpperCase()+(stale[k]?' — edited before latest review':'')+'\n'+(draft[k]??out[k])),'EVIDENCE',...rows.filter(r=>r.w||r.hits.length).map(r=>r.name+' / '+stateOf(r)+'\n'+r.hits.map(h=>'“'+h.quote+'” '+h.why).join('\n')+(r.note?'\nReviewer: '+r.note:''))].join('\n\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([doc],{type:'text/plain;charset=utf-8'}));a.download='BriefReady-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
});
source.oninput=refresh;box.oninput=e=>{if(e.target.id==='writing')draft[tab]=e.target.value};
start(examples[0]);
