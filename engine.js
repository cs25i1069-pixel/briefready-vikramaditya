const fields=[
 ['Scope',3,'Which pages or screens are in scope, and what should we exclude?'],
 ['Features',3,'Which features must work at launch?'],
 ['Deadline',3,'What exact date should we deliver the first usable version?'],
 ['Content owner',2,'Who will supply the final text, images and other content?'],
 ['Acceptance',3,'What must pass before you sign off on delivery?'],
 ['Budget',1,'What budget and currency should the estimate respect?'],
 ['Deployment',1,'Where should we host or deliver the finished product?'],
 ['Design',0,'Could you share a visual reference and describe what you like about it?'],
 ['Other constraints',0,'What other constraints should we keep in mind?'],
 ['Project',0,'What type of product should we deliver?']
];
const patterns=[
 /\b(?:(?:one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s*[- ]?\s*(?:pages?|screens?)|single[- ]page|landing page|one[- ]pager|(?:pages|screens)\s*(?:include|are|:)\s*[^.!?;\n]+|(?:only|exactly) [^.;!?\n]{2,65} pages?)\b/i,
 /\b(?:(?!(?:a|the|and|with|for|or|no|include|need|want|add|an|online) )[\w-]+ (?:page|form|gateway|integration|system|calendar|tracking|dashboard|support|search|catalogue|catalog|checkout|cart|booking|payments?|notifications?|management|filter|authentication|accounts?|buttons?|gallery)|contact form|payment gateway|work on mobile|mobile[- ]friendly|responsive|blog|gallery|checkout|login|log in|sign[- ]?up|search|shopping cart|file upload|push notifications|product listing|admin panel|shopping basket|multilingual|live chat|appointment scheduling|online ordering|export to PDF|PDF export|CSV export|filtering|payments?|booking|chatbot|analytics|SEO|dark mode|inventory|newsletter|wishlist|dashboard|WhatsApp|Stripe|PayPal|Razorpay|UPI|maps?|reviews?|testimonials?|API)\b/i,
 /\b(?:asap|soon|urgently?|quickly|fast turnaround|deadline|next (?:week|month)|(?:mon|tues|wednes|thurs|fri|satur|sun)day|(?:in|within) \d+ (?:days?|weeks?|months?)|\d{4}-\d\d?-\d\d?|\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}|(?:\d{1,2}(?:st|nd|rd|th)?\s+)?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+\d{1,2})?(?:,? \d{4})?)\b/i,
 /\b(?:we|i|you|client|team|designer|customer|owner|agency|vendor|developer|[A-Z][a-z]+)\b(?:['’]ll| will| can| shall| to| must)?\s+(?:supply|send|provide|write|deliver|prepare|create|handle|supplies|provides?)\b[^.;!?\n]{0,70}\b(?:content|copy|text|assets|images|photos|pictures|logo|menu|descriptions|graphics|videos?)\b|\b(?:content owner|(?:content|images|copy|photos) (?:provided|supplied) by)\s*:?\s*\w+/i,
 /\b(?:accepted (?:if|when)|acceptance criteria|done when|sign[- ]?off (?:when|if)|complete when|must pass|ready when|approved when|passes all)\b[^.;!?\n]*/i,
 /(?:₹|\$|€|£|\b(?:INR|USD|EUR|Rs\.?|GBP)\s*)\s*[\d,.]+[kK]?\b|\b[\d,.]+[kK]?\s*(?:rupees|dollars|INR|USD|EUR|GBP)\b|\b(?:budget|cheap|affordable)\b/i,
 /\b(?:deploy(?:ed)?|host(?:ed|ing)?|publish)\s+(?:it |the site )?(?:on|to|via|using|at)\s+[^,.;!?\n]+|\b(?:netlify|vercel|AWS|firebase|heroku|github pages|render.com|hosting)\b/i,
 /\b(?:modern|clean|minimal(?:ist)?|simple|sleek|elegant|beautiful|professional|stylish|attractive|nice|intuitive|user[- ]friendly|premium|cool|fancy|eye[- ]catching|visually appealing)\b/i,
 /\b(?:must use|built (?:in|with)|use only|without|avoid|do not|don't|no|must not|cannot|under \d+ seconds?|WCAG|GDPR|WordPress|React|Shopify)\b[^.;!?\n]*/i,
 /\b(?:(?:e-commerce|ecommerce|portfolio|bakery|business|restaurant|mobile|web|iOS|Android|online) )?(?:website|web site|site|app|application|store|platform|portal)(?: for (?:my |our |a |an )?[a-z]+)?\b/i
];
const distinct=a=>[...new Set(a)];
function examine(src){
 const rows=fields.map(([name,w,q],id)=>({id,name,w,q,hits:[],note:'',na:false}));
 const add=(id,start,text,why='')=>{
  const quote=src.slice(start,start+text.length);
  if(!quote.trim()||quote!==text)return;
  const row=rows[id];
  if(!row.hits.some(x=>x.start===start&&x.quote===quote))row.hits.push({quote,start,why})
 };
 for(const m of src.matchAll(/(?:[^;!?\n.]|(?<=Rs)\.(?=\s*\d)|\.(?=\d))+/gi)){
  const line=m[0],offset=m.index;
  const caution=/\b(?:no|not|without|never|except|avoid|exclude|don't|don’t|won't|cannot|instead of|remove)\b/i.test(line)?'Check exclusion':/\b(?:maybe|possibly|ideally|optional|if|could|might|perhaps|or|probably|roughly|around|approximately|about|preferably|may need|can we)\b/i.test(line)||src[offset+line.length]==='?'?'Conditional wording':'';
  patterns.forEach((re,id)=>{
   if(id===9&&/host|deploy/i.test(line)&&!/(?:build|create|design)/i.test(line))return;
   if(id===1&&patterns[4].test(line))return;
   for(const h of line.matchAll(new RegExp(re,'gi'))){
    let quote=h[0],start=offset+h.index,why=caution;
    if(id===1&&/^(?:a|the|and|with|for|or|no|include|need|want|add|an|online) /i.test(quote)){const k=quote.indexOf(' ')+1;quote=quote.slice(k);start+=k}
    if(id===1&&/^\d+ pages?$/i.test(quote))continue;
    if(id===2&&/^\d{1,2}[/-]\d{1,2}[/-]/.test(quote))why='Check day and month order';
    if(id===2&&/^(?:[a-z]+ +)?\d{4}$/i.test(quote))why='Specify a day';
    if(id===2&&/^\d{4}-/.test(quote)){
      const [year,month,day]=quote.split('-').map(Number);
      if(month<1||month>12||day<1||day>new Date(year,month,0).getDate())why='Check calendar date'
    }
    if(id===2&&!/\d{4}/.test(quote))why='Confirm exact date';
    if(id===2&&/^deadline$/i.test(quote)&&/\d{4}/.test(line))continue;
    if(id===2&&/^may$/i.test(quote)&&!/[0-9]/.test(line))continue;
    if(id===5&&/(?:\d\s*[-–]\s*\d|\d\s*to\s*\d)/i.test(line)&&!/\d{4}-\d/.test(line)){why='Check possible range';start=offset+line.search(/\S/);quote=line.trim()}
    if(id===5&&/^budget$/i.test(quote)&&/[₹$€£]|inr|usd|rs\.|rupees|dollars|gbp|eur/i.test(line))continue;
    if(id===5&&!/\d/.test(quote))why='Confirm amount and currency';
    if(id===6&&/^hosting$/i.test(quote))why='Confirm hosting choice';
    if(id===7)why='Subjective wording';
    if(id===8&&patterns[1].test(line)&&/^no/i.test(quote))continue;
    if(id===8&&/^no\b/i.test(quote))why='Check exclusion';
    if(id===4&&quote.split(/\s+/).length<4)why='Define a measurable test';
    if(why&&id!==7&&caution){start=offset+line.search(/\S/);quote=line.trim()}
    add(id,start,quote,why)
   }
  })
 }
 for(const i of [0,2,5,6]){
  const row=rows[i];if(distinct(row.hits.map(x=>x.quote.toLowerCase())).length>1)row.hits.forEach(x=>x.why='Multiple values to reconcile')
 }
 return rows
}
const included=r=>r.hits.filter(h=>h.choice!=='omit');
const needs=h=>h.choice==='ask'||(!h.choice&&!!h.why);
function capture(rows,src,id,a,b){
 if(!rows[id]||!Number.isInteger(a)||!Number.isInteger(b)||a<0||b>src.length||a>=b)return false;
 const quote=src.slice(a,b).trim(),start=a+src.slice(a,b).indexOf(quote);
 if(!quote||quote.length>300||rows[id].hits.some(h=>h.start===start&&h.quote===quote))return false;
 rows[id].hits.push({quote,start,choice:'ask',why:'Selected by reviewer'});return true
}
function stateOf(r){return r.na?'Excluded':r.note.trim()?'Reviewed':included(r).some(needs)?'Unclear':included(r).some(h=>h.choice==='keep')?'Reviewed':included(r).length?'Confirmed':'Missing'}
function measure(rows){
 let total=0,got=0;const critical=[];
 for(const r of rows)if(!r.na){total+=r.w;if(['Confirmed','Reviewed'].includes(stateOf(r)))got+=r.w;else if([0,2,4].includes(r.id))critical.push(r.name)}
 return {got,total,score:total?Math.round(got*100/total):null,critical}
}
function outputs(src,rows){
 const facts=[],tasks=[],notes=[],pending=[],ask=[];
 for(const r of rows){
  if(r.na||(!r.w&&!included(r).length&&!r.note.trim()))continue;
  if(r.note.trim()){notes.push(r.name+' — '+r.note.trim());if(r.id<2||r.id===9)tasks.push('[ ] '+r.note.trim()+' (reviewer)');continue}
  const clear=distinct(included(r).filter(x=>!needs(x)&&x.choice!=='keep').map(x=>x.quote));
  for(const h of included(r).filter(h=>h.choice==='keep')){notes.push(r.name+' — '+h.quote);if(r.id<2||r.id===9)tasks.push('[ ] '+h.quote+' (reviewer)')}
  if(clear.length){facts.push(r.name+' — '+clear.join(' • '));if(r.id<2||r.id===9)tasks.push(...clear.map(t=>'[ ] '+t))}
  if(['Unclear','Missing'].includes(stateOf(r))){
   pending.push(r.name+' — To be confirmed');
   ask.push({id:r.id,text:(included(r).some(needs)?'Regarding “'+distinct(included(r).filter(needs).map(h=>h.quote)).join('” and “')+'” — ':'')+r.q})
  }
 }
 ask.sort((a,b)=>[0,2,4,3,1,5,6,7,8,9].indexOf(a.id)-[0,2,4,3,1,5,6,7,8,9].indexOf(b.id));
 return {brief:['PROJECT BRIEF','Client request',src,'Confirmed evidence',facts.join('\n')||'No clear matches yet.',...(notes.length?['Reviewer clarifications',notes.join('\n')]:[]),...(pending.length?['Open decisions',pending.join('\n')]:[])].join('\n\n'),check:distinct(tasks).join('\n')||'No confirmed deliverables yet.',questions:ask.map((x,i)=>(i+1)+'. '+x.text).join('\n\n')||'No open checklist questions.',ask}
}
if(typeof module!=='undefined')module.exports={capture,examine,measure,outputs,stateOf}
