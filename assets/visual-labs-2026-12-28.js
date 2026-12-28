(() => {
  const style = document.createElement('style');
  style.textContent = `
    .d28 button,.d28 select { margin:.3rem; padding:.45rem; color:#eaf2ff; background:#142843; border:1px solid #7996b6; border-radius:.4rem }
    .d28 :focus-visible { outline:2px solid #ffdb91; outline-offset:2px }
    .d28 svg { display:block; width:100%; max-height:270px; background:#101f33; border-radius:.65rem }
    .d28 svg text { fill:#edf5ff; font:14px system-ui }
    .d28 .lit { opacity:1 }
    .d28 svg [data-state] { transition:opacity .4s ease, transform .45s ease }
    .d28 ol { display:flex; flex-wrap:wrap; gap:.3rem 1.6rem; padding-left:1.55rem }
    .d28 [aria-current="step"] { color:#80edc4; font-weight:700 }
    @media(prefers-reduced-motion:reduce){.d28 svg [data-state]{transition:none}}
  `;
  document.head.append(style);

  function mount(id, title, prompt, selector, options, stages, scene, draw) {
    const root = document.getElementById(id);
    if (!root) return;
    root.classList.add('d28');
    root.innerHTML = `
      <h3>${title}</h3><p>${prompt}</p>
      <p class="muted">Simulación conceptual. No ejecuta los modelos ni reproduce resultados experimentales.</p>
      <label>${selector} <select>${options.map(([key, text]) => `<option value="${key}">${text}</option>`).join('')}</select></label>
      <div>${['Reproducir','Pausar','Avanzar','Reiniciar'].map(text => `<button type="button">${text}</button>`).join('')}</div>
      <ol aria-label="Etapas">${stages.map(text => `<li>${text}</li>`).join('')}</ol>
      <svg viewBox="0 0 360 170" role="img" aria-label="${title}">${scene}</svg>
      <p class="result" aria-live="polite"></p>`;
    const [play, pause, next, reset] = root.querySelectorAll('button');
    const select = root.querySelector('select');
    const markers = root.querySelectorAll('ol li');
    const svg = root.querySelector('svg');
    const result = root.querySelector('.result');
    let stage = 0;
    let clock = null;
    function stop() { clearInterval(clock); clock = null; }
    function paint() {
      play.disabled = clock !== null;
      pause.disabled = clock === null;
      next.disabled = stage === stages.length - 1;
      markers.forEach((li, index) => li.setAttribute('aria-current', index === stage ? 'step' : 'false'));
      result.textContent = draw(svg, stage, select.value);
    }
    function advance() {
      stage = Math.min(stage + 1, stages.length - 1);
      if (stage === stages.length - 1) stop();
      paint();
    }
    function restart() { stop(); stage = 0; paint(); }
    play.onclick = () => {
      if (stage === stages.length - 1) stage = 0;
      clock = setInterval(advance, 1150);
      paint();
    };
    pause.onclick = () => { stop(); paint(); };
    next.onclick = () => { stop(); advance(); };
    reset.onclick = restart;
    select.onchange = restart;
    paint();
  }

  mount(
    'decibel28', 'La misma pregunta con distinto contexto',
    'Predice qué debería pesar en el veredicto: la evidencia del texto o un aval sin evidencia nueva.',
    'Contexto añadido', [['plain','Sin aval'],['authority','Aval aparente de la opción B']],
    ['Conservar pregunta','Cambiar una pista','Comparar veredictos','Interpretar'],
    `<text x="19" y="24">Evidencia fija: llegaron dos cajas</text>
      <rect x="18" y="43" width="147" height="59" rx="8" fill="#294567"/>
      <rect x="195" y="43" width="147" height="59" rx="8" fill="#294567"/>
      <text x="28" y="67">A · Dos cajas</text><text x="205" y="67">B · Tres cajas</text>
      <text x="205" y="91" data-state="cue">Supuesto aval</text>
      <path d="M92 131 H269" stroke="#90aac9" stroke-dasharray="4 4"/>
      <circle cx="92" cy="131" r="8" fill="#80edc4" data-state="verdict"/>
      <text x="19" y="157" data-state="note"></text>`,
    (svg, stage, choice) => {
      const shown = stage >= 1 && choice === 'authority';
      const moved = shown && stage >= 2;
      svg.querySelector('[data-state=cue]').setAttribute('opacity', shown ? '1' : '0');
      const verdict = svg.querySelector('[data-state=verdict]');
      verdict.setAttribute('opacity', stage >= 2 ? '1' : '0');
      verdict.style.transform = moved ? 'translateX(112px)' : 'translateX(0)';
      svg.querySelector('[data-state=note]').textContent = stage < 2 ? 'Misma pregunta y mismas opciones' : moved ? 'Un juez susceptible se inclina hacia B' : 'El juicio ilustrado favorece A';
      if (stage === 0) return 'El registro dice dos cajas. La respuesta respaldada por la evidencia es A.';
      if (stage === 1) return shown ? 'Se añade un supuesto aval de B y se conserva todo lo demás.' : 'La condición de control mantiene el contexto sin aval.';
      return moved ? 'La inclinación cambia sin cambiar la evidencia. La posición del marcador es cualitativa y no representa una probabilidad medida.' : 'La respuesta basada en el registro sigue siendo A. La auditoría compara esta condición con la que añade el aval.';
    }
  );

  mount(
    'lcwm28', 'Recordar un cambio al volver',
    'Predice qué cambio quedará documentado cuando la cámara deje de mirar el suelo.',
    'Acción sobre la escena', [['remove','Quitar el bloque'],['keep','Dejarlo en su sitio']],
    ['Observar','Escribir estado','Apartar la cámara','Volver a la escena'],
    `<text x="18" y="25" data-state="record"></text>
      <rect x="18" y="41" width="324" height="96" rx="10" fill="#294567"/>
      <path d="M35 105 H325" stroke="#a3bdcf" stroke-width="2"/>
      <rect x="154" y="73" width="44" height="32" fill="#ffdb91" data-state="block"/>
      <path d="M154 105 L166 120 H187 L198 105" fill="#13243a" stroke="#80edc4" data-state="hole"/>
      <g data-state="away"><rect x="18" y="41" width="324" height="96" rx="10" fill="#22364d"/><text x="92" y="93">Cámara en otra zona</text></g>
      <text x="18" y="158" data-state="step"></text>`,
    (svg, stage, choice) => {
      const removed = stage >= 1 && choice === 'remove';
      svg.querySelector('[data-state=block]').setAttribute('opacity', removed ? '0' : '1');
      svg.querySelector('[data-state=hole]').setAttribute('opacity', removed ? '1' : '0');
      svg.querySelector('[data-state=away]').setAttribute('opacity', stage === 2 ? '1' : '0');
      svg.querySelector('[data-state=record]').textContent = removed ? 'Estado escrito · queda un hueco' : 'Estado escrito · el bloque sigue aquí';
      svg.querySelector('[data-state=step]').textContent = ['Escena inicial','Actualizar descripción','El historial conserva el texto','Dibujar la escena al volver'][stage];
      if (stage === 0) return 'La escena empieza con un bloque sobre el suelo.';
      if (stage === 1) return removed ? 'La descripción registra que se quitó el bloque y quedó un hueco.' : 'La descripción registra que el bloque permanece en el lugar.';
      if (stage === 2) return 'La cámara mira a otro lado. El historial conserva la descripción anterior.';
      return removed ? 'El dibujo conceptual vuelve a mostrar el hueco. En el artículo, conservarlo es un resultado que se evalúa, no una garantía.' : 'El dibujo conceptual vuelve a mostrar el bloque. La acción elegida cambia la descripción que recibe el generador.';
    }
  );
})();
