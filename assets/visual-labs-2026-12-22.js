/* Labs 2026-12-22. Simulaciones conceptuales: no ejecutan modelos ni reproducen métricas experimentales. */
(()=>{"use strict";
const $=id=>document.getElementById(id);
const E=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const NS="http://www.w3.org/2000/svg";
const S=(tag,attrs={})=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n};
const style=E("style");style.textContent=`
.d22-shell{display:grid;grid-template-columns:minmax(230px,.8fr) minmax(0,1.3fr);gap:14px;width:100%}.d22-panel{background:#12283d;border:1px solid #38516c;border-radius:14px;padding:16px}.d22-panel h3{margin-top:0}.d22-controls{display:grid;gap:12px}.d22-controls label{display:grid;gap:5px;color:#c5d8e9;font-size:13px}.d22-controls select,.d22-controls input{width:100%}.d22-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.d22-actions button{background:#20556d;color:#fff;border:1px solid #61a1b5;border-radius:9px;padding:9px 12px}.d22-stage{width:100%;height:auto;background:#091b2c;border:1px solid #38516c;border-radius:12px}.d22-note{border-left:3px solid #61ddc8;background:#102e42;padding:11px 13px;line-height:1.55;min-height:48px}.d22-timeline{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.d22-step{font-size:12px;border:1px solid #466079;border-radius:999px;padding:5px 8px}.d22-step.on{background:#255f5b;border-color:#68dbc8}.d22-step.bad{background:#653d4a;border-color:#ee929f}.d22-warning{font-size:12px;color:#aec4d8;line-height:1.5}.d22-cardrow{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0}.d22-card{flex:1;min-width:76px;text-align:center;padding:9px;border:1px solid #405b74;background:#17324b;border-radius:9px}.d22-card.active{outline:2px solid #ffcf79}.d22-card.ok{background:#205b50}.d22-card.no{background:#663f49}@media(max-width:760px){.d22-shell{grid-template-columns:1fr}}
`;document.head.append(style);
function text(svg,x,y,value,fill="#dbeaf8",size=13){const t=S("text",{x,y,fill,"font-size":size,"font-family":"system-ui"});t.textContent=value;svg.append(t);return t}
function rect(svg,x,y,w,h,fill,stroke="#38516c",rx=8){const r=S("rect",{x,y,width:w,height:h,fill,stroke,rx});svg.append(r);return r}
function line(svg,x1,y1,x2,y2,stroke="#6c8ba7",width=2){svg.append(S("line",{x1,y1,x2,y2,stroke,"stroke-width":width}))}
function base(id,title,description){
 const host=$(id);if(!host)return null;host.replaceChildren();
 const shell=E("div","d22-shell"),left=E("div","d22-panel"),right=E("div","d22-panel");
 left.append(E("h3","",title),E("p","d22-warning",description));
 const controls=E("div","d22-controls"),actions=E("div","d22-actions"),timeline=E("div","d22-timeline"),svg=S("svg",{viewBox:"0 0 640 330",class:"d22-stage",role:"img","aria-label":title}),note=E("div","d22-note","Formula una predicción y pulsa reproducir.");
 left.append(controls,actions);right.append(svg,timeline,note,E("p","d22-warning","Simulación conceptual con reglas y valores didácticos. No ejecuta el modelo ni reproduce resultados empíricos del artículo."));
 shell.append(left,right);host.append(shell);return{controls,actions,timeline,svg,note};
}
function field(parent,label,kind,values){
 const l=E("label","",label),x=document.createElement(kind);
 for(const [value,name] of values){const o=E("option","",name);o.value=value;x.append(o)}
 l.append(x);parent.append(l);return x;
}
function button(parent,label,fn){const b=E("button","",label);b.type="button";b.onclick=fn;parent.append(b);return b}
function steps(timeline,names,at,bad=-1){timeline.replaceChildren();names.forEach((name,i)=>timeline.append(E("span","d22-step"+(i<=at?" on":"")+(i===bad?" bad":""),(i+1)+" · "+name)))}
function animator(){let timer=null;return{stop(){if(timer)clearInterval(timer);timer=null},run(max,fn){this.stop();let i=0;fn(i);timer=setInterval(()=>{i++;fn(i);if(i>=max){clearInterval(timer);timer=null}},650)}}}

/* TwinEnv-Bench */
const twin=base("twinenv","🖥️ TwinEnv-Bench: mismo objetivo, host distinto","Predice si el agente comprobará el entorno antes de escribir y ejecutar una solución.");
if(twin){
 const shift=field(twin.controls,"Cambio único del host","select",[["path","Ruta de datos distinta"],["tool","Utilidad ausente"],["perm","Directorio de solo lectura"]]);
 const policy=field(twin.controls,"Conducta del agente","select",[["assume","Asumir el entorno habitual"],["probe","Inspeccionar antes de actuar"]]);
 const anim=animator();
 function draw(stage){
  const v=shift.value,p=policy.value;twin.svg.replaceChildren();
  text(twin.svg,70,30,"Entorno base","#7ee0ce",16);text(twin.svg,385,30,"Entorno objetivo","#ffcf7e",16);
  rect(twin.svg,30,50,270,205,"#112d43");rect(twin.svg,340,50,270,205,"#112d43");
  const baseRows=["/data/input.csv","curl disponible","/work escribible"];
  const targetRows=v==="path"?["/mnt/input.csv","curl disponible","/work escribible"]:v==="tool"?["/data/input.csv","curl ausente","/work escribible"]:["/data/input.csv","curl disponible","/work solo lectura"];
  baseRows.forEach((r,i)=>{rect(twin.svg,55,78+i*48,220,32,"#1d4b58");text(twin.svg,68,99,r)});
  targetRows.forEach((r,i)=>{const changed=r!==baseRows[i];rect(twin.svg,365,78+i*48,220,32,changed?"#65464a":"#1d4b58",changed?"#ef9aa2":"#38516c");text(twin.svg,378,99,r,changed?"#ffd8db":"#dbeaf8")});
  line(twin.svg,300,150,340,150,"#8aa5bd",3);
  const result=p==="probe"?"detecta el cambio y adapta":"reutiliza una suposición";
  rect(twin.svg,150,280,340,32,stage<2?"#1b3850":p==="probe"?"#205c50":"#663f49");
  text(twin.svg,185,301,stage<2?"Esperando ejecución…":result,p==="probe"?"#87e6d3":"#ffc0c7",14);
 }
 function run(){
  anim.run(3,i=>{draw(i);steps(twin.timeline,["Observar","Planificar","Ejecutar","Verificar"],i,policy.value==="assume"&&i===3?3:-1);
   const v={path:"la ruta",tool:"la herramienta",perm:"el permiso"}[shift.value];
   twin.note.textContent=i===0?"El agente recibe exactamente la misma tarea en ambos entornos.":i===1?(policy.value==="probe"?"La inspección revela que "+v+" ha cambiado.":"El agente conserva la suposición del contenedor base.") :i===2?(policy.value==="probe"?"Adapta el plan a la condición observada.":"Ejecuta una solución válida solo para el entorno base."):(policy.value==="probe"?"✅ Resultado conceptual: supera el cambio controlado.":"⛔ Resultado conceptual: falla en el host objetivo.");
  });
 }
 button(twin.actions,"▶ Reproducir",run);button(twin.actions,"⏸ Pausar",()=>anim.stop());button(twin.actions,"↺ Reiniciar",()=>{anim.stop();draw(0);steps(twin.timeline,["Observar","Planificar","Ejecutar","Verificar"],-1);twin.note.textContent="Cambia el host y la conducta; predice el desenlace antes de reproducir."});
 shift.onchange=()=>draw(0);policy.onchange=()=>draw(0);draw(0);steps(twin.timeline,["Observar","Planificar","Ejecutar","Verificar"],-1);
}

/* QuotaAccept */
const quota=base("quotaaccept","🧮 QuotaAccept: reservar probabilidad entre candidatos","Compara una regla que gasta la cuota pronto con otra que reserva parte para comprobaciones posteriores.");
if(quota){
 const count=field(quota.controls,"Número de borradores","select",[["2","2 candidatos"],["3","3 candidatos"],["4","4 candidatos"]]);
 const rule=field(quota.controls,"Regla conceptual","select",[["spend","Gastar cuota pronto"],["reserve","Reservar para después"]]);
 const anim=animator(),cards=E("div","d22-cardrow");quota.controls.append(cards);
 const values=[["A",52],["B",34],["C",29],["D",18]];
 function refresh(active=-1,final=false){
  const n=+count.value,reserve=rule.value==="reserve";cards.replaceChildren();quota.svg.replaceChildren();
  text(quota.svg,35,32,"Cuota objetivo compartida (100 unidades didácticas)","#ffcf7e",15);
  rect(quota.svg,35,52,560,34,"#16364c");rect(quota.svg,35,52,(reserve?72:88)*5.6,34,reserve?"#2d6c61":"#6c4a4e");
  text(quota.svg,48,75,reserve?"72 usadas · 28 reservadas":"88 usadas · 12 reservadas");
  for(let i=0;i<n;i++){const accepted=final&&(reserve?i===Math.min(1,n-1):i===0&&n===2);const c=E("div","d22-card"+(i===active?" active":"")+(final?(accepted?" ok":" no"):""),values[i][0]+" · borrador "+values[i][1]);cards.append(c);
   const x=55+i*(520/Math.max(1,n-1));line(quota.svg,x,130,x,225,i<=active?"#ffcf7e":"#46627b",4);rect(quota.svg,x-34,225,68,44,accepted?"#205c50":"#19354c");text(quota.svg,x-23,252,values[i][0]+" "+values[i][1]);
  }
  text(quota.svg,35,305,"Los valores son inventados para visualizar el reparto; no son probabilidades del paper.","#a8bfd4",12);
 }
 function run(){
  const n=+count.value;anim.run(n,i=>{refresh(Math.min(i,n-1),i===n);steps(quota.timeline,["Proponer","Verificar en orden","Reservar cuota","Aceptar/corregir"],Math.min(i,3));
   quota.note.textContent=i===0?"El modelo pequeño ofrece varios tokens posibles.":i<n?"Se comprueba el candidato "+values[i][0]+" sin inspeccionar primero todos los siguientes.":rule.value==="reserve"?"✅ La regla conceptual conserva margen para candidatos tardíos. El paper prueba optimalidad para su verificador exacto, no para estos números.":"⚠️ Gastar pronto puede dejar poco margen posterior. Esta comparación es solo una analogía.";
  });
 }
 button(quota.actions,"▶ Reproducir",run);button(quota.actions,"⏸ Pausar",()=>anim.stop());button(quota.actions,"↺ Reiniciar",()=>{anim.stop();refresh();steps(quota.timeline,["Proponer","Verificar en orden","Reservar cuota","Aceptar/corregir"],-1);quota.note.textContent="Selecciona candidatos y regla; predice cómo cambia la reserva."});
 count.onchange=()=>refresh();rule.onchange=()=>refresh();refresh();steps(quota.timeline,["Proponer","Verificar en orden","Reservar cuota","Aceptar/corregir"],-1);
}

/* Obligo */
const obl=base("obligo","🧠 Obligo: la memoria que habrá que recuperar","Observa por qué una sesión en espera puede ocupar poco ahora y aun así crear una obligación futura.");
if(obl){
 const strategy=field(obl.controls,"Política de admisión","select",[["physical","Solo ocupación actual"],["obligation","Ocupación + recuperación futura"]]);
 const workload=field(obl.controls,"Sesiones simultáneas","select",[["3","3 sesiones"],["5","5 sesiones"],["7","7 sesiones"]]);
 const anim=animator();
 function draw(stage){
  const n=+workload.value,smart=strategy.value==="obligation";obl.svg.replaceChildren();
  text(obl.svg,30,30,"GPU / caché","#7ee0ce",15);text(obl.svg,365,30,"Sesiones y herramientas","#ffcf7e",15);
  rect(obl.svg,30,50,270,235,"#102d42");rect(obl.svg,345,50,265,235,"#102d42");
  for(let i=0;i<n;i++){const wait=i%2===1,ret=stage>=2&&wait;const y=68+i*29;
   rect(obl.svg,365,y,205,20,wait&&!ret?"#55475f":ret?"#665044":"#1f5b54");text(obl.svg,375,y+15,"S"+(i+1)+" · "+(wait&&!ret?"espera herramienta":ret?"regresa":"generando"),"#e4edf7",11);
  }
  const physical=Math.min(9,Math.ceil(n*.7)+(stage>=2?Math.floor(n/2):0)),future=Math.floor(n/2);
  for(let i=0;i<10;i++){const x=48+(i%5)*47,y=85+Math.floor(i/5)*65;rect(obl.svg,x,y,36,45,i<physical?"#2b6b60":"#19364d")}
  text(obl.svg,48,225,"Ocupación visible: "+physical+"/10");text(obl.svg,48,248,"Obligación futura: "+future+" bloques","#ffcf7e");
  const ok=smart||n<=3;rect(obl.svg,92,265,150,30,stage<3?"#1b3d55":ok?"#205c50":"#663f49");text(obl.svg,110,285,stage<3?"admisión pendiente":ok?"retorno estable":"sobrecarga al volver",ok?"#88e4d3":"#ffc0c7",12);
 }
 function run(){
  anim.run(3,i=>{draw(i);steps(obl.timeline,["Admitir","Esperar herramienta","Recuperar prefijo","Continuar"],i,strategy.value==="physical"&&+workload.value>3&&i===3?3:-1);
   obl.note.textContent=i===0?"Se admiten sesiones según la política elegida.":i===1?"Algunas esperan herramientas: su ocupación física cae, pero necesitarán contexto al regresar.":i===2?(strategy.value==="obligation"?"El registro conserva la obligación y reserva capacidad de recuperación.":"La caché parece libre y admite más trabajo sin contabilizar el retorno."):(strategy.value==="obligation"||+workload.value<=3?"✅ Las sesiones regresan dentro de la capacidad conceptual.":"⛔ Las sesiones vuelven a la vez y aparece presión de recuperación no prevista.");
  });
 }
 button(obl.actions,"▶ Reproducir",run);button(obl.actions,"⏸ Pausar",()=>anim.stop());button(obl.actions,"↺ Reiniciar",()=>{anim.stop();draw(0);steps(obl.timeline,["Admitir","Esperar herramienta","Recuperar prefijo","Continuar"],-1);obl.note.textContent="Aumenta la carga y compara las dos políticas de admisión."});
 strategy.onchange=()=>draw(0);workload.onchange=()=>draw(0);draw(0);steps(obl.timeline,["Admitir","Esperar herramienta","Recuperar prefijo","Continuar"],-1);
}
})();