const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const scripts=html.split('<script>').slice(1).map(x=>x.split('</script>')[0]).filter(Boolean);
assert(scripts.length>=2,'original application and atlas scripts');
for(const script of scripts)new vm.Script(script,{filename:'inline.js'});
const labs=[...html.matchAll(/<button[^>]+data-lab="([^"]+)"/g)].map(m=>m[1]);
assert.equal(labs.length,26,'26 static lab buttons');assert.equal(new Set(labs).size,26,'unique static lab ids');
for(const id of labs)assert(html.includes('id="'+id+'"'),'missing lab view '+id);
assert(html.includes('id="atlasCanvas"'),'atlas canvas');
assert(html.includes('id="atlasButtons"'),'atlas HTML nodes');
assert(html.includes('observatory:topic'),'topic event');
assert(html.includes('prefers-reduced-motion'),'reduced motion');
const registry=[...html.matchAll(/"labId":"([^"]+)"/g)].map(m=>m[1]);assert(registry.length>=16,'16 base registry mappings');
const data=JSON.parse(fs.readFileSync('data/papers.json','utf8'));
assert(Array.isArray(data)?data.length>=35:(Array.isArray(data.papers)&&data.papers.length>=35),'35 research papers');
const modules=['assets/visual-labs.js','assets/visual-labs-extended.js',...Array.from({length:16},(_,i)=>`assets/visual-labs-2026-11-${String(i+14).padStart(2,'0')}.js`)];
for(const path of modules){assert(fs.existsSync(path),path);new vm.Script(fs.readFileSync(path,'utf8'),{filename:path})}
const latest=fs.readFileSync('assets/visual-labs-2026-11-29.js','utf8');
for(const id of ['socialfuse','arxiv-2609-17496'])assert(latest.includes(id),'missing latest lab mapping '+id);
for(const path of modules)assert(html.includes(path),'visual module not loaded: '+path);
const quizIds=[...html.matchAll(/paperId":"([^"]+)"/g)].map(m=>m[1]);
for(const path of modules){
  const source=fs.readFileSync(path,'utf8');
  quizIds.push(...[...source.matchAll(/paperId:"([^"]+)"/g)].map(m=>m[1]));
}
assert.equal(quizIds.length,data.length,'one quiz question per paper');assert.equal(new Set(quizIds).size,data.length,'unique quiz paper ids');
for(const paper of data)assert(quizIds.includes(paper.id),'paper absent from quiz: '+paper.id);
assert(html.includes('qi=(qi+1)%qs.length'),'quiz navigation covers dynamic questions');
const selected=data.at(-1);assert.equal(selected.presentedDate,'2026-11-25','presentation date');assert.equal(selected.date,'2026-09-15','original preprint date');assert.equal(selected.paragraphs.length,5,'five editorial paragraphs');
assert(html.includes('Presentado '),'presentation label');
console.log(`Static checks passed: ${data.length} papers/questions, dates, modules and accessibility markers`);


