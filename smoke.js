const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ui={},el=id=>ui[id]??={value:'',innerHTML:'',scrollIntoView(){},focus(){},setSelectionRange(s,e){this.span=[s,e]}};
const ctx=vm.createContext({document:{querySelectorAll:()=>[],getElementById:el,addEventListener:(k,f)=>ui[k]=f,querySelector:el},innerWidth:390,confirm:()=>true,setTimeout:()=>1,clearTimeout(){},navigator:{clipboard:{writeText:x=>ui.copy=x}}});
for(const m of fs.readFileSync('index.html','utf8').matchAll(/<script>(.*?)<\/script>/gs))vm.runInContext(m[1],ctx);
const click=(id,dataset={})=>ui.click({target:{closest:()=>({id,dataset})}});
(async()=>{
assert.match(ui.score.innerHTML,/19% coverage/);
await click('',{example:'1'});assert.match(ui.score.innerHTML,/100% coverage/);
await click('',{example:'2'});assert.match(ui.view.innerHTML,/Multiple values/);
ui.source.value='Build a website. No login. Contact form. <img onerror=alert(1)>';ui.source.oninput();await click('run');assert.doesNotMatch(ui.view.innerHTML,/<img/);
await click('',{quote:'9,0'});assert.equal(ui.source.value.slice(...ui.source.span),'website');
await click('',{tab:'brief'});assert.match(ui.view.innerHTML,/&lt;img/);
ui.view.oninput({target:{id:'writing',value:'custom edits'}});await click('',{tab:'review'});el('note2').value='1 Jan';el('na2').checked=false;await click('',{update:'2'});await click('',{tab:'brief'});assert.match(ui.view.innerHTML,/Evidence changed/);await click('copy');assert.equal(ui.copy,'custom edits');
await click('regen');await click('copy');assert.match(ui.copy,/Reviewer clarifications/);
await click('',{tab:'questions'});await click('copy');assert.match(ui.copy,/pages or screens/);
await click('',{tab:'check'});await click('copy');assert.doesNotMatch(ui.copy,/No login/);
await click('reset');assert.equal(ui.source.value,'');console.log('Simulated UI checks passed')
})()
