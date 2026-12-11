const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const source=fs.readFileSync('assets/visual-labs-2026-12-11.js','utf8');new vm.Script(source);
for(const id of ['liveimitation','denoiseepochs','experiencereader','jaca','tokenabstention'])assert(source.includes(`id:"${id}"`),id);
for(const control of ['prev','play','pause','next','reset'])assert(source.includes(`data-a=\"${control}\"`),control);
assert(source.includes('SIMULACIÓN CONCEPTUAL · NO REPRODUCE DATOS EMPÍRICOS'));
assert(source.includes('aria-live="polite"'));
const papers=JSON.parse(fs.readFileSync('data/papers.json','utf8'));assert.equal(papers.length,103);
const canonical=papers.filter(p=>p.canonicalId).map(p=>p.canonicalId);assert.equal(new Set(canonical).size,canonical.length);
for(const p of papers.slice(-5)){assert.equal(p.paragraphs.length,5);assert(p.paragraphs[3].startsWith('Es interesante porque…'));assert.equal(p.announcedDate,'2026-12-11')}
console.log('Daily 2026-12-11 checks passed: 5 labs, 103 unique papers');
