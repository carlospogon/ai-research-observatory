const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const scripts=html.split('<script>').slice(1).map(x=>x.split('</script>')[0]).filter(Boolean);
assert(scripts.length>=2,'original application and atlas scripts');
for(const script of scripts)new vm.Script(script,{filename:'inline.js'});
const labs=[...html.matchAll(/<button[^>]+data-lab="([^"]+)"/g)].map(m=>m[1]);
assert(labs.length>=39,'at least 39 static lab buttons');assert.equal(new Set(labs).size,labs.length,'unique static lab ids');
const playbackLabs=new Map([
  ['assets/visual-labs-2026-12-19.js',['contextaction','rsiaudit','cooke']],
  ['assets/visual-labs-2026-12-20.js',['livelock','aasist4','espa','feal']],
]);
for(const ids of playbackLabs.values())for(const id of ids)assert(labs.includes(id),'missing lab button '+id);
for(const id of labs)assert(html.includes('id="'+id+'"'),'missing lab view '+id);
assert(html.includes('id="atlasCanvas"'),'atlas canvas');
assert(html.includes('id="atlasButtons"'),'atlas HTML nodes');
assert(html.includes('observatory:topic'),'topic event');
assert(html.includes('prefers-reduced-motion'),'reduced motion');
const registry=[...html.matchAll(/"labId":"([^"]+)"/g)].map(m=>m[1]);assert(registry.length>=16,'16 base registry mappings');
const data=JSON.parse(fs.readFileSync('data/papers.json','utf8'));
assert(Array.isArray(data)?data.length>=35:(Array.isArray(data.papers)&&data.papers.length>=35),'35 research papers');
const modules=['assets/visual-labs.js','assets/visual-labs-extended.js',...Array.from({length:17},(_,i)=>`assets/visual-labs-2026-11-${String(i+14).padStart(2,'0')}.js`),...[...html.matchAll(/<script\b[^>]*\bsrc="(?:\.\/)?(assets\/visual-labs-2026-12-\d{2}\.js)"/g)].map(m=>m[1])];
for(const path of playbackLabs.keys())assert(modules.includes(path),'playback module must be loaded: '+path);
for(const path of modules){assert(fs.existsSync(path),path);new vm.Script(fs.readFileSync(path,'utf8'),{filename:path})}
const latest=fs.readFileSync('assets/visual-labs-2026-11-30.js','utf8');
for(const id of ['multiverse','honeypots','pocketrl','siren','arxiv-2611-37957','arxiv-2611-37917','arxiv-2611-37942','arxiv-2611-37905'])assert(latest.includes(id),'missing latest lab mapping '+id);
const today=fs.readFileSync('assets/visual-labs-2026-12-01.js','utf8');
for(const id of ['selfguard','recwm','worldolympiad','tgi','arxiv-2611-41910','arxiv-2611-41827','arxiv-2611-41757','arxiv-2611-41771'])assert(today.includes(id),'missing today lab mapping '+id);
const current=fs.readFileSync('assets/visual-labs-2026-12-02.js','utf8');
for(const id of ['muon','robopser','harness2','arxiv-2611-41906','arxiv-2611-41908','arxiv-2611-41846'])assert(current.includes(id),'missing current lab mapping '+id);
const newest=fs.readFileSync('assets/visual-labs-2026-12-03.js','utf8');
for(const id of ['flip','tsd','unwrite','anyh','arxiv-2612-04353','arxiv-2612-04323','arxiv-2612-04321','arxiv-2612-04360'])assert(newest.includes(id),'missing newest lab mapping '+id);
const daily=fs.readFileSync('assets/visual-labs-2026-12-04.js','utf8');
for(const id of ['agentgeo','waitvla','wddq','flung','arxiv-2612-06322','arxiv-2612-06308','arxiv-2612-06312','arxiv-2612-06003'])assert(daily.includes(id),'missing daily lab mapping '+id);
const latestDaily=fs.readFileSync('assets/visual-labs-2026-12-05.js','utf8');
for(const id of ['leadgold','nativefmri','qiskitcascade','insync','casc','arxiv-2612-04365','arxiv-2612-04367','arxiv-2612-04403','arxiv-2612-04415','arxiv-2612-04466'])assert(latestDaily.includes(id),'missing latest daily lab mapping '+id);
const sunday=fs.readFileSync('assets/visual-labs-2026-12-06.js','utf8');
for(const id of ['arkroute','godelswap','l2d','arxiv-2612-06276','arxiv-2612-06167','arxiv-2612-06259'])assert(sunday.includes(id),'missing Sunday lab mapping '+id);
const monday=fs.readFileSync('assets/visual-labs-2026-12-07.js','utf8');
for(const id of ['swarmgov','funcoords','emsenergy','farwam','arxiv-2612-07908','arxiv-2612-07984','arxiv-2612-07853','arxiv-2612-07966'])assert(monday.includes(id),'missing Monday lab mapping '+id);
const tuesday=fs.readFileSync('assets/visual-labs-2026-12-08.js','utf8');
for(const id of ['admchoice','mistaketrace','stemfly','loopvim','severity','arxiv-2612-11711','arxiv-2612-11691','arxiv-2612-11683','arxiv-2612-11715','arxiv-2612-11636'])assert(tuesday.includes(id),'missing Tuesday lab mapping '+id);
const wednesday=fs.readFileSync('assets/visual-labs-2026-12-09.js','utf8');
for(const id of ['constructlexis','metadata','measurebench','timeh2o','dialogueoutcome','arxiv-2612-11986','arxiv-2612-11947','arxiv-2612-12308','arxiv-2612-13597','arxiv-2612-13673'])assert(wednesday.includes(id),'missing Wednesday lab mapping '+id);
const thursday=fs.readFileSync('assets/visual-labs-2026-12-10.js','utf8');
for(const id of ['duplexvoice','toxtrace','roborepro','aiscibench','foldblock','arxiv-2612-13684','arxiv-2612-13623','arxiv-2612-13548','arxiv-2612-13502','arxiv-2612-13531'])assert(thursday.includes(id),'missing Thursday lab mapping '+id);
const friday=fs.readFileSync('assets/visual-labs-2026-12-11.js','utf8');
for(const id of ['liveimitation','denoiseepochs','experiencereader','jaca','tokenabstention','arxiv-2612-16126','arxiv-2612-16107','arxiv-2612-16090','arxiv-2612-16033','arxiv-2612-16095'])assert(friday.includes(id),'missing Friday lab mapping '+id);
const saturday=fs.readFileSync('assets/visual-labs-2026-12-12.js','utf8');
for(const id of ['frontierloop','pochiaudit','codecarrow','matterfunnel','thinkingcollapse','arxiv-2612-17333','arxiv-2612-17241','arxiv-2612-17284','arxiv-2612-17224','arxiv-2612-17319'])assert(saturday.includes(id),'missing Saturday lab mapping '+id);
const sunday2=fs.readFileSync('assets/visual-labs-2026-12-13.js','utf8');
for(const id of ['vasetest','gascontact','avffield','arxiv-2612-17223','arxiv-2612-17334','arxiv-2612-17207'])assert(sunday2.includes(id),'missing Sunday lab mapping '+id);
const monday2=fs.readFileSync('assets/visual-labs-2026-12-14.js','utf8');
for(const id of ['lentoloop','circuitclip','spidiagram','manifoldstages','arxiv-2612-18627','arxiv-2612-18568','arxiv-2612-18611','arxiv-2612-17911'])assert(monday2.includes(id),'missing Monday lab mapping '+id);
const tuesday2=fs.readFileSync('assets/visual-labs-2026-12-15.js','utf8');
for(const id of ['artrltasks','locusweights','dgmamemory','claimcontext','arxiv-2612-21970','arxiv-2612-22145','arxiv-2612-21999','arxiv-2612-22117'])assert(tuesday2.includes(id),'missing Tuesday lab mapping '+id);
const wednesday2=fs.readFileSync('assets/visual-labs-2026-12-16.js','utf8');
for(const id of ['spillkv','carsjudge','extracontact','dimememory','arxiv-2612-24831','arxiv-2612-24822','arxiv-2612-24864','arxiv-2612-24873'])assert(wednesday2.includes(id),'missing Wednesday lab mapping '+id);
for(const path of modules)assert(html.includes(path),'visual module not loaded: '+path);
const quizIds=[...html.matchAll(/paperId":"([^"]+)"/g)].map(m=>m[1]);
for(const path of modules){
  const source=fs.readFileSync(path,'utf8');
  quizIds.push(...[...source.matchAll(/paperId:"([^"]+)"/g)].map(m=>m[1]));
}
const uniqueQuizIds=new Set(quizIds);assert.equal(uniqueQuizIds.size,data.length,'every paper represented in quiz');
for(const paper of data)assert(uniqueQuizIds.has(paper.id),'paper absent from quiz: '+paper.id);
assert(html.includes('qi=(qi+1)%qs.length'),'quiz navigation covers dynamic questions');
const expectedDates=new Map([['arxiv-2612-18501',['2026-12-11','2026-12-15']],['arxiv-2612-22573',['2026-12-14','2026-12-16']],['arxiv-2612-22951',['2026-12-14','2026-12-16']],['arxiv-2612-29072',['2026-12-17','2026-12-18']],['arxiv-2612-29037',['2026-12-17','2026-12-18']],['arxiv-2612-26601',['2026-12-16','2026-12-17']]]);
for(const selected of data.filter(p=>expectedDates.has(p.id))){const [submitted,announced]=expectedDates.get(selected.id);assert.equal(selected.date,submitted,'original submission date');assert.equal(selected.announcedDate,announced,'announcement date');assert.equal(selected.paragraphs.length,5,'five editorial paragraphs');assert(selected.paragraphs[3].startsWith('Es interesante porque…'),'required fourth paragraph');assert(selected.score>=7,'editorial threshold')}
const thursday2=fs.readFileSync('assets/visual-labs-2026-12-17.js','utf8');for(const id of ['openphysics','panojepa','jitworld'])assert(thursday2.includes(id),'missing Thursday lab '+id);
const friday2=fs.readFileSync('assets/visual-labs-2026-12-18.js','utf8');for(const id of ['peargo','directact','inttoken'])assert(friday2.includes(id),'missing Friday lab '+id);
assert(html.includes('Presentado '),'presentation label');
// Exercise the real lab controls with a deterministic clock.
function element(tagName){
  return {tagName,children:[],style:{},classList:{toggle(){}},
    append(...children){this.children.push(...children)},
    replaceChildren(){this.children=[]}};
}
function descendants(node,tagName){
  return [...(node.tagName===tagName?[node]:[]),...node.children.flatMap(child=>descendants(child,tagName))];
}
for(const [labModule,labIds] of playbackLabs){
  const roots=new Map(labIds.map(id=>[id,element('div')]));
  const activeTimers=new Map();
  let nextTimer=0;
  vm.runInNewContext(fs.readFileSync(labModule,'utf8'),{
    document:{head:element('head'),createElement:element,getElementById:id=>roots.get(id)},
    setInterval:tick=>{activeTimers.set(++nextTimer,tick);return nextTimer},
    clearInterval:id=>activeTimers.delete(id),
  },{filename:labModule});
  for(const [id,root] of roots){
    const buttons=descendants(root,'button');
    const press=label=>{
      const button=buttons.find(b=>b.textContent.includes(label));
      assert(button,id+': missing '+label);
      button.onclick();
    };
    if(id==='livelock'){
      const [context,monitor]=descendants(root,'select');
      context.value='small';monitor.value='off';
    }
    press('Reproducir');press('Reproducir');
    assert.equal(activeTimers.size,1,id+': only one playback timer');
    press('Pausar');
    assert.equal(activeTimers.size,0,id+': no playback after Pause');
    press('Reproducir');press('Reproducir');press('Reiniciar');
    assert.equal(activeTimers.size,0,id+': no playback after Reset');
    if(id==='livelock')descendants(root,'select')[0].value='wide';
    press('Reproducir');
    const [tick]=activeTimers.values();tick();tick();tick();
    assert.equal(activeTimers.size,0,id+': timer stops at the last step');
  }
}

console.log(`Atlas checks passed: ${data.length} papers/questions, dates, modules and accessibility markers`);


