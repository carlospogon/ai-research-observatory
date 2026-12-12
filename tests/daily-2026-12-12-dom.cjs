const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {parseHTML}=require('linkedom');
const source=fs.readFileSync('assets/visual-labs-2026-12-12.js','utf8');new vm.Script(source);
for(const id of ['frontierloop','pochiaudit','codecarrow','matterfunnel','thinkingcollapse'])assert(source.includes(`id:"${id}"`),id);
for(const control of ['prev','play','pause','next','reset'])assert(source.includes(`data-a=\"${control}\"`),control);
assert(source.includes('SIMULACIÓN CONCEPTUAL · NO REPRODUCE DATOS EMPÍRICOS'));
assert(source.includes('aria-live="polite"'));
const papers=JSON.parse(fs.readFileSync('data/papers.json','utf8'));assert.equal(papers.length,108);
const canonical=papers.filter(p=>p.canonicalId).map(p=>p.canonicalId);assert.equal(new Set(canonical).size,canonical.length);
for(const p of papers.slice(-5)){assert.equal(p.paragraphs.length,5);assert(p.paragraphs[3].startsWith('Es interesante porque…'));assert.equal(p.announcedDate,'2026-12-12')}
const {document,window}=parseHTML('<html><head></head><body><section id="lab"><div class="tabs"></div></section></body></html>');
Object.defineProperty(window.HTMLSelectElement.prototype,'value',{configurable:true,get(){return [...this.options].find(x=>x.hasAttribute('selected'))?.value||this.options[0]?.value||''},set(v){[...this.options].forEach(x=>x.toggleAttribute('selected',x.value===v))}});
const context={document,window,researchRegistry:{},qs:[],papers,updateLabCount(){},sortLearningViews(){},setInterval,clearInterval};vm.createContext(context);new vm.Script(source).runInContext(context);
for(const id of ['frontierloop','pochiaudit','codecarrow','matterfunnel','thinkingcollapse']){const root=document.getElementById(id);assert(root,id+' mounted');assert.equal(root.querySelectorAll('.stage').length,5);for(let i=0;i<4;i++)root.querySelector('[data-a="next"]').onclick();assert.notEqual(root.querySelector('.result-main').textContent,'—',id+' observable result');root.querySelector('[data-a="reset"]').onclick();assert.equal(root.querySelector('.result-main').textContent,'—',id+' reset')}
assert.equal(context.qs.length,5);assert.equal(Object.keys(context.researchRegistry).length,5);
console.log('Daily 2026-12-12 checks passed: 5 labs, 108 unique papers');
