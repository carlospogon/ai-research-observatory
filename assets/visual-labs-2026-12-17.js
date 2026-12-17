/* Visual laboratories 2026-12-17. Conceptual explanations only; no paper metrics are reproduced. */
(()=>{"use strict";
const $=id=>document.getElementById(id);
const E=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const style=E("style");style.textContent=`
.l17-shell{grid-column:1/-1;border:1px solid #2d4962;border-radius:18px;background:#0d1b2f;padding:18px}
.l17-grid{display:grid;grid-template-columns:minmax(240px,.75fr) minmax(300px,1.25fr);gap:16px}
.l17-panel{border:1px solid #314b65;border-radius:15px;background:#10233a;padding:16px}
.l17-panel h3{margin:.2rem 0 .7rem}.l17-controls{display:grid;gap:12px}.l17-controls label{font-size:13px;color:#bed0e5}
.l17-controls select,.l17-controls input{width:100%;margin-top:5px}.l17-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.l17-actions button{border:1px solid #5a8097;border-radius:9px;background:#17445c;color:#fff;padding:9px 12px}
.l17-stage{position:relative;min-height:290px;overflow:hidden;border:1px solid #36546c;border-radius:14px;background:linear-gradient(180deg,#173b58 0 49%,#263d35 50%);isolation:isolate}
.l17-note{min-height:68px;margin-top:12px;border-left:3px solid #62dfc9;background:#132b42;padding:11px 13px;line-height:1.55}
.l17-warning{font-size:12px;color:#a9bdd2;margin-top:10px}.l17-timeline{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:12px 0}
.l17-step{border:1px solid #3b536b;border-radius:8px;padding:7px 4px;text-align:center;font-size:11px;color:#91aac0}.l17-step.on{background:#1b625f;color:#fff;border-color:#65dcc8}
.l17-pano{position:absolute;inset:18px;border:2px solid #6f9bb0;border-radius:50%;background:conic-gradient(from 25deg,#162d4d,#3e7590,#c3935b,#234c44,#162d4d);transition:transform .7s ease}
.l17-ray{position:absolute;left:50%;top:50%;width:42%;height:2px;background:#fff2a3;transform-origin:left center}.l17-anchor{position:absolute;width:58px;height:32px;display:grid;place-items:center;border:1px solid #fff;border-radius:8px;background:#0a1a2dcc;font-size:12px;transition:transform .7s,opacity .7s}
.l17-world{position:absolute;inset:12px;width:620px;background:repeating-linear-gradient(90deg,transparent 0 78px,#ffffff12 79px 80px),repeating-linear-gradient(0deg,transparent 0 78px,#ffffff12 79px 80px)}
.l17-object{position:absolute;width:58px;height:58px;border:2px solid #ffd47e;border-radius:10px;background:#493c2d;display:grid;place-items:center;transition:left .7s,top .7s}
.l17-camera{position:absolute;left:10px;top:10px;width:285px;height:265px;border:3px solid #70e7ed;border-radius:12px;box-shadow:0 0 0 1000px #06111b66;transition:left .7s}
.l17-physics{display:flex;align-items:flex-end;justify-content:space-around;gap:8px;height:245px;padding:18px}
.l17-level{width:17%;min-width:52px;border:1px solid #6d849a;border-radius:10px 10px 4px 4px;background:#1a3149;display:grid;place-items:center;text-align:center;font-size:12px;padding:4px;transition:height .45s,background .45s}.l17-level.on{background:#23645e;border-color:#71e4cd}
@media(max-width:760px){.l17-grid{grid-template-columns:1fr}.l17-stage{min-height:260px}.l17-timeline{grid-template-columns:repeat(2,1fr)}}`;
document.head.append(style);
function timeline(host,labels){const t=E("div","l17-timeline");const chips=labels.map(x=>{const n=E("div","l17-step",x);t.append(n);return n});host.append(t);return i=>chips.forEach((c,j)=>c.classList.toggle("on",j<=i))}
function button(host,label,fn){const b=E("button","",label);b.type="button";b.onclick=fn;host.append(b)}
function mount(id,title,intro){const host=$(id);if(!host)return null;host.replaceChildren();const shell=E("div","l17-shell"),grid=E("div","l17-grid"),left=E("div","l17-panel"),right=E("div","l17-panel");left.append(E("h3","",title),E("p","",intro));grid.append(left,right);shell.append(grid);host.append(shell);return{left,right}}
function control(parent,label,node){const l=E("label","",label);l.append(node);parent.append(l);return node}
function select(options){const s=E("select");options.forEach(([v,t])=>{const o=E("option","",t);o.value=v;s.append(o)});return s}
function conceptWarning(parent){parent.append(E("p","l17-warning","⚠️ Simulación conceptual: explica el mecanismo lógico del paper; no ejecuta el modelo ni reproduce resultados experimentales."))}
function panoLab(){
 const x=mount("panojepa","360°-JEPA · Predice antes de mirar","Escenario: una cámara panorámica se inclina. Predice si la etiqueta de un mismo rayo permanecerá estable.");
 if(!x)return;const controls=E("div","l17-controls"),tilt=select([["25","Inclinación 25°"],["70","Inclinación 70°"],["150","Cámara invertida 150°"]]),mode=select([["plain","Sin alineación física"],["aligned","Rayos alineados entre vistas"]]);
 control(controls,"Rotación de cámara",tilt);control(controls,"Método",mode);x.left.append(controls);const actions=E("div","l17-actions");x.left.append(actions);
 const stage=E("div","l17-stage"),pano=E("div","l17-pano"),ray=E("div","l17-ray"),door=E("div","l17-anchor","Puerta"),pipe=E("div","l17-anchor","Tubería");door.style.cssText="left:66%;top:24%";pipe.style.cssText="left:20%;top:68%";pano.append(ray,door,pipe);stage.append(pano);x.right.append(stage);
 const setStep=timeline(x.right,["1 · Vista base","2 · Rotar","3 · Transportar rayo","4 · Comparar"]),note=E("div","l17-note","Formula tu predicción y pulsa reproducir.");x.right.append(note);let timer=null;
 function reset(){clearInterval(timer);pano.style.transform="rotate(0deg)";door.style.transform="translate(0,0)";pipe.style.transform="translate(0,0)";door.style.opacity=pipe.style.opacity="1";setStep(-1);note.textContent="Predicción: sin correspondencia de rayos, la proyección puede desplazar las características; con alineación, se compara la misma dirección física."}
 function run(){reset();let i=0;timer=setInterval(()=>{setStep(i);if(i===1)pano.style.transform="rotate("+tilt.value+"deg)";if(i===2&&mode.value==="aligned")pano.style.transform="rotate(0deg)";if(i===2&&mode.value==="plain"){door.style.transform="translate(-60px,45px)";pipe.style.transform="translate(70px,-40px)";door.style.opacity=pipe.style.opacity=".55"}if(i===3){clearInterval(timer);note.textContent=mode.value==="aligned"?"Resultado conceptual: el sistema transporta las coordenadas y compara el mismo rayo físico; las etiquetas vuelven a su anclaje.":"Resultado conceptual: al comparar posiciones de la cuadrícula sin transportar rayos, las representaciones derivan con la rotación."}i++},520)}
 button(actions,"▶ Reproducir",run);button(actions,"⏸ Pausar",()=>clearInterval(timer));button(actions,"↺ Reiniciar",reset);conceptWarning(x.right);reset()
}
function jitLab(){
 const x=mount("jitworld","JiT-World · Estado fuera de cámara","Escenario: el usuario avanza y un personaje mueve una silla fuera de la vista. Predice qué verá al regresar.");
 if(!x)return;const controls=E("div","l17-controls"),memory=select([["video","Solo historial de vídeo"],["state","Estado explícito con cajas"]]),action=select([["move","Mover la silla"],["stay","No cambiar la silla"]]);control(controls,"Memoria del mundo",memory);control(controls,"Acción fuera de cámara",action);x.left.append(controls);const actions=E("div","l17-actions");x.left.append(actions);
 const stage=E("div","l17-stage"),world=E("div","l17-world"),chair=E("div","l17-object","🪑"),npc=E("div","l17-object","NPC"),camera=E("div","l17-camera");chair.style.cssText="left:95px;top:165px";npc.style.cssText="left:180px;top:70px";world.append(chair,npc,camera);stage.append(world);x.right.append(stage);
 const setStep=timeline(x.right,["1 · Observar","2 · Explorar","3 · Cambiar fuera","4 · Regresar"]),note=E("div","l17-note","Predice si la silla conservará su nueva posición.");x.right.append(note);let timer=null;
 function reset(){clearInterval(timer);camera.style.left="10px";chair.style.left="95px";npc.style.left="180px";setStep(-1);note.textContent="La caja representa identidad y posición; el vídeo aporta apariencia. El experimento compara recordar imágenes con mantener estado ejecutable."}
 function run(){reset();let i=0;timer=setInterval(()=>{setStep(i);if(i===1)camera.style.left="310px";if(i===2&&action.value==="move"){npc.style.left="350px";if(memory.value==="state")chair.style.left="420px"}if(i===3){camera.style.left="10px";if(action.value==="move"&&memory.value==="video")chair.style.left="95px";clearInterval(timer);note.textContent=action.value==="stay"?"Resultado conceptual: no hubo cambio y la silla permanece.":memory.value==="state"?"Resultado conceptual: el motor conserva la caja en su nueva posición aunque el movimiento ocurrió fuera de cámara.":"Resultado conceptual: el historial visual no contiene el movimiento; al volver, puede reconstruir el estado antiguo."}i++},600)}
 button(actions,"▶ Ejecutar escena",run);button(actions,"⏭ Avanzar al resultado",()=>{clearInterval(timer);if(action.value==="move"&&memory.value==="state")chair.style.left="420px";note.textContent=memory.value==="state"?"El estado explícito registra el cambio.":"Solo vídeo: el cambio no observado no queda especificado.";setStep(3)});button(actions,"↺ Reiniciar",reset);conceptWarning(x.right);reset()
}
function physicsLab(){
 const x=mount("openphysics","OpenPhysics-Bench · Del intento al certificado","Escenario: un agente propone un resultado nuevo. Predice hasta qué nivel puede avanzar según la evidencia aportada.");
 if(!x)return;const controls=E("div","l17-controls"),proof=select([["claim","Solo explicación verbal"],["numeric","Cálculo numérico repetible"],["certificate","Certificado formal o intervalo riguroso"]]),novelty=select([["known","Iguala la referencia"],["better","Mejora la referencia"],["target","Alcanza el objetivo científico"]]);control(controls,"Evidencia entregada",proof);control(controls,"Relación con la literatura",novelty);x.left.append(controls);const actions=E("div","l17-actions");x.left.append(actions);
 const stage=E("div","l17-stage"),levels=E("div","l17-physics");["L0 válido","L1 solución","L2 referencia","L3 mejora","L4 avance"].forEach((t,i)=>{const n=E("div","l17-level",t);n.style.height=(62+i*34)+"px";levels.append(n)});stage.append(levels);x.right.append(stage);
 const setStep=timeline(x.right,["1 · Propuesta","2 · Verificar","3 · Comparar","4 · Auditar"]),note=E("div","l17-note","El nivel depende tanto del mérito como de una prueba verificable.");x.right.append(note);let timer=null;
 function maxLevel(){if(proof.value==="claim")return 0;if(proof.value==="numeric")return novelty.value==="known"?2:1;return novelty.value==="known"?2:novelty.value==="better"?3:4}
 function reset(){clearInterval(timer);[...levels.children].forEach(n=>n.classList.remove("on"));setStep(-1);note.textContent="Una afirmación nueva no basta: el benchmark exige evidencia que un verificador pueda recomputar o certificar."}
 function run(){reset();const max=maxLevel();let i=0;timer=setInterval(()=>{setStep(Math.min(i,3));[...levels.children].forEach((n,j)=>n.classList.toggle("on",j<=Math.min(i,max)));if(i===4){clearInterval(timer);note.textContent=max===0?"Resultado conceptual: la explicación no produce un objeto verificable; queda en L0.":max===1?"Resultado conceptual: el cálculo sugiere una solución, pero no certifica una mejora sobre la referencia.":"Resultado conceptual: la evidencia certificable permite llegar hasta "+["L0","L1","L2","L3","L4"][max]+". La novedad real todavía requiere comparación bibliográfica y revisión experta."}i++},450)}
 button(actions,"▶ Evaluar intento",run);button(actions,"↺ Reiniciar",reset);conceptWarning(x.right);reset()
}
function boot(){panoLab();jitLab();physicsLab()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();