const $=s=>document.querySelector(s),el=id=>document.getElementById(id),safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const examples=['Build a modern website for my bakery with a menu page and contact form. It should work on mobile. I need it ASAP.','Build a three-page website with a contact form and a gallery. Deliver by 15 March 2027. We will provide all photos and text. Budget ₹45,000. Deploy on Netlify. Accepted when the form sends an email and the gallery loads on mobile.','Create an online store with a shopping cart and payment gateway. Deliver by 20 May 2027. Launch on 28 May 2027. Maybe add login. No newsletter. Keep the design simple.'];
const source=el('source'),box=el('view'),tabs={review:'Evidence',brief:'Brief',check:'Checklist',questions:'Questions'};
let src='',rows=[],tab='review',draft={},stale={},timer,showAll=false;
function toast(s){el('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>el('toast').textContent='',3200)}
const dirty=()=>Object.keys(draft).length||rows.some(r=>r.note||r.na||r.hits.some(h=>h.choice));
function refresh(){
 el('length').textContent=source.value.length+' / 8,000';
 const changed=source.value!==src;
 el('dirty').textContent=changed?'Reanalyse to review this message. Previous results are hidden.':'';
 el('results').hidden=el('score').hidden=changed||!src;
 el("tagger").hidden=changed||!src;el('run').disabled=!source.value.trim()
}
function start(s){
 if(dirty()&&!confirm('Replace this review and its edits? Download first if you need a copy.'))return;
 filter='All';src=source.value=s;rows=examine(src);draft={};stale={};tab='review';showAll=false;refresh();draw()
}
let filter='All';
function invalidate(){
 for(const key of Object.keys(draft))stale[key]=true;
 draw()
}
function score(){
 const m=measure(rows),used=rows.filter(r=>r.w&&!r.na),resolved=r=>['Confirmed','Reviewed'].includes(stateOf(r)),count=used.filter(resolved).length;
 const idx=examples.indexOf(src);
 el('sourceTitle').textContent=idx<0?'Client request':['Sample · Bakery','Sample · Clear scope','Sample · Conflicting dates'][idx];
 for(const t of document.querySelectorAll('[data-example]'))t.classList.toggle('chosen',Number(t.dataset.example)===idx);
 el('score').innerHTML=`<div class="label">${idx>=0?'Sample request':'Client request'} · Coverage</div><h2>${used.length?count+' of '+used.length+' key fields resolved':'No weighted fields selected'}</h2>
 <div class="segments">${used.map(r=>'<i class="'+(resolved(r)?'ok':'')+'" title="'+r.name+'"></i>').join('')}</div>
 <p>${idx===0&&!dirty()?'This sample leaves key details out on purpose. Start with scope, deadline and acceptance.':m.critical.length?'Ask first about '+m.critical.join(', ').toLowerCase()+'.':'Check your findings with the client before sign-off.'}</p>
 <button data-tab="questions" class="go">Review client questions →</button>
 <details><summary>How coverage is calculated</summary><p>BriefScore · ${m.score===null?'N/A':m.score+'% coverage'} (${m.got} of ${m.total} weighted points). This measures how much the request specifies. It does not rate the quality of your work.</p><small>Confirmed and reviewed fields earn their weight. Excluded fields leave the total. Design, project type and constraints are advisory.</small>${rows.filter(r=>r.w).map(r=>'<div class="spread"><small>'+r.name+'</small><small>'+stateOf(r)+' · '+r.w+' pts</small></div>').join('')}</details>`
}
function draw(){
 score();el('nav').innerHTML=Object.entries(tabs).map(([k,v])=>`<button class="${tab===k?'active':''}" data-tab="${k}">${v}${stale[k]?' *':''}</button>`).join('');
 if(tab==='review'){
 const visible=rows.filter(r=>r.w||r.hits.length||r.note||r.na||r.hits.some(h=>h.choice)).sort((a,b)=>(b.id===9)-(a.id===9));
 const matches=(r,f)=>f==='All'||(f==='Resolved'?['Confirmed','Reviewed','Excluded'].includes(stateOf(r)):stateOf(r)===f);
 const list=visible.filter(r=>matches(r,filter));
 box.innerHTML=`<div class="spread"><h2>Evidence review</h2><button id="save">Download review ↓</button></div><p class="muted">Click a quote to find its source. Correct a match using the menu beside it.</p>
 <div class="row filters">${['All','Unclear','Missing','Resolved'].map(f=>`<button class="${f===filter?'active':''}" data-filter="${f}">${f} · ${visible.filter(r=>matches(r,f)).length}</button>`).join('')}</div>
 ${list.length?'':'<p>Nothing in this view. Choose All for the full review.</p>'}`+list.map(r=>`<article class="block"><div class="spread"><h3>${r.name}</h3><span class="pill ${stateOf(r)}">${stateOf(r)}</span></div>
 ${r.hits.map((hit,i)=>`<div class="hit"><button class="quote" data-quote="${r.id},${i}">“${safe(hit.quote)}” ↗</button><select aria-label="Review ${r.name} match ${i+1}" data-match="${r.id},${i}" ${r.na||r.note?'disabled':''}>${Object.entries({'':hit.why?'Unclear':'Confirmed',keep:'Verify',ask:'Ask client',omit:'Ignore'}).map(([k,v])=>'<option value="'+k+'" '+((hit.choice||'')===k?'selected':'')+'>'+v+'</option>').join('')}</select></div><small>${hit.choice?({keep:'Verified by reviewer',omit:'Ignored by reviewer',ask:'Needs client input'})[hit.choice]:hit.why}</small>`).join('')||'<small>No matching evidence found.</small>'}
 ${r.note&&!r.na?'<p style="overflow-wrap:anywhere">Reviewer override · '+safe(r.note)+'</p>':''}
 ${!r.na&&['Unclear','Missing'].includes(stateOf(r))?'<p class="muted">'+r.q+'</p>':''}
 <details><summary>Review decision</summary><label>Replace this field with a reviewer clarification<input type="text" placeholder="Enter the agreed wording" id="note${r.id}" maxlength="500" value="${safe(r.note)}"></label><label><input type="checkbox" id="na${r.id}" ${r.na?'checked':''}> Not applicable</label><button class="go" data-update="${r.id}">Apply decision</button></details></article>`).join('');
 return
 }
 const out=outputs(src,rows),value=draft[tab]??out[tab];
 box.innerHTML=`<div class="spread"><h2>${tab==='questions'?'QuestionIQ':tab==='check'?'Deliverables':'Project brief'}</h2><button class="go" id="copy">Copy ${tabs[tab].toLowerCase()}</button></div>
 ${stale[tab]?'<div class="warn">Evidence changed. Your edits are preserved. Regenerate to use the new evidence.</div>':''}
 ${tab==='questions'&&draft[tab]===undefined&&!showAll&&out.ask.length?'<p class="muted">Highest priority first · '+out.ask.length+' open</p>'+out.ask.slice(0,5).map((q,i)=>'<div class="ask"><b>0'+(i+1)+'</b>'+safe(q.text)+'</div>').join('')+'<button class="split" id="all">Edit all '+out.ask.length+' questions</button>':'<label>Editable draft · changes stay in this tab</label><textarea aria-label="Editable draft" id="writing">'+safe(value)+'</textarea>'}
 <div class="row actions"><button id="print">Print / Save PDF</button><button id="save">Download review ↓</button><button id="regen">Regenerate</button></div><small class="split">Copy includes the full current '+tabs[tab].toLowerCase()+'. Only the evidence review changes BriefScore.</small>`
}
document.addEventListener('click',async e=>{
 const t=e.target.closest('button');if(!t)return;const d=t.dataset;
 if(d.example!==undefined){if(source.value!==src&&source.value.trim()&&!confirm('Replace your unanalysed text?'))return;start(examples[+d.example])}
 if(t.id==='run'&&source.value.trim()){if(source.value!==src)start(source.value);else{tab='review';filter='All';draw()}if(innerWidth<=820&&!el('results').hidden)el('results').scrollIntoView()}
 if(t.id==='reset'){if(confirm('Clear this request and all edits?')){src=source.value='';rows=[];draft={};refresh();el('results').hidden=el('score').hidden=el('tagger').hidden=true;source.focus()}}
 if(t.id==='guide')$('dialog').showModal();
 if(t.id==='mask'){source.value=source.value.replace(/[\w.+-]+@[\w.-]+\.\w+/g,'[email]').replace(/(?:\+?\d[ ()-]*){10,15}/g,'[phone] ');refresh();toast('Check the masked text before analysis.')}
 if(d.filter){filter=d.filter;draw()}
 if(d.tab){tab=d.tab;draw();if(innerWidth<=820)el('results').scrollIntoView()}
 if(t.id==='tag'){
 const r=rows[+el('category').value];
 if(r.na||r.note)return toast('Clear the field override or exclusion first.');
 if(!capture(rows,src,r.id,source.selectionStart,source.selectionEnd))return toast('Select a new phrase of 1–300 characters in the request first.');
 tab='review';filter='All';invalidate();toast('Added for review. Select Verify to confirm the quote.')
 }
 if(t.id==='print'){
 if(Object.keys(stale).length&&!confirm('Some manual drafts predate the latest evidence. Print them as edited?'))return;
 const answers=outputs(src,rows);
 el('paper').innerHTML='<h1>BriefReady · Project review</h1>'+['brief','check','questions'].map(k=>'<h2>'+tabs[k]+(stale[k]?' · earlier edit':'')+'</h2>'+safe(draft[k]??answers[k])).join('');
 window.print();el('paper').textContent=''
 }
 if(d.quote){const [id,i]=d.quote.split(','),h=rows[id].hits[i];source.focus();source.setSelectionRange(h.start,h.start+h.quote.length);source.scrollIntoView({block:'center'})}
 if(d.update){const r=rows[d.update];r.note=el('note'+r.id).value.trim();r.na=el('na'+r.id).checked;Object.keys(draft).forEach(k=>stale[k]=true);draw();toast('Review updated')}
 if(t.id==='all'){showAll=true;draw()}
 if(t.id==='regen'&&(draft[tab]===undefined||confirm('Replace manual edits with the latest review?'))){delete draft[tab];delete stale[tab];draw()}
 if(t.id==='copy'){try{await navigator.clipboard.writeText(draft[tab]??outputs(src,rows)[tab]);toast('Copied')}catch{showAll=true;draw();el('writing').select();toast('Selection ready. Use Ctrl+C or ⌘C.')}}
 if(t.id==='save'){
 const out=outputs(src,rows);
 const doc=['BRIEFREADY • CLIENT REQUEST COVERAGE '+(measure(rows).score??'—')+'%',...['brief','check','questions'].map(k=>tabs[k].toUpperCase()+(stale[k]?' — edited before latest review':'')+'\n'+(draft[k]??out[k])),'EVIDENCE',...rows.filter(r=>r.w||r.hits.length).map(r=>r.name+' / '+stateOf(r)+'\n'+r.hits.map(h=>'“'+h.quote+'” '+(h.choice||h.why)).join('\n')+(r.note?'\nReviewer: '+r.note:''))].join('\n\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([doc],{type:'text/plain;charset=utf-8'}));a.download='BriefReady-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
});
el('category').innerHTML=fields.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('');
 box.onchange=e=>{if(e.target.dataset.match){const [id,i]=e.target.dataset.match.split(',');rows[id].hits[i].choice=e.target.value;invalidate();toast('Evidence and outputs updated')}};
 source.oninput=refresh;box.oninput=e=>{if(e.target.id==='writing')draft[tab]=e.target.value};
start(examples[0]);
