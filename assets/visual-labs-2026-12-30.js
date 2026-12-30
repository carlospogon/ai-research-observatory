(() => {
  const style = document.createElement('style');
  style.textContent = `
    .d30 button,.d30 select { margin:.3rem; padding:.45rem; color:#eaf2ff; background:#142843; border:1px solid #7996b6; border-radius:.4rem }
    .d30 :focus-visible { outline:2px solid #ffdb91; outline-offset:2px }
    .d30 svg { display:block; width:100%; max-height:270px; background:#101f33; border-radius:.65rem }
    .d30 svg text { fill:#edf5ff; font:14px system-ui }
    .d30 .lit { opacity:1 }
    .d30 svg [data-state] { transition:opacity .4s ease, transform .45s ease }
    .d30 ol { display:flex; flex-wrap:wrap; gap:.3rem 1.6rem; padding-left:1.55rem }
    .d30 [aria-current="step"] { color:#80edc4; font-weight:700 }
    @media(prefers-reduced-motion:reduce){.d30 svg [data-state]{transition:none}}
  `;
  document.head.append(style);

  function mount(id, title, prompt, selector, options, stages, scene, draw) {
    const root = document.getElementById(id);
    if (!root) return;
    root.classList.add('d30');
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
    'optimizer30', 'Dos maneras de igualar el presupuesto',
    'Predice qué contadores se igualan y cuáles pueden diferir.',
    'Presupuesto compartido', [['tokens','Misma cantidad de texto'],['time','Mismo tiempo']],
    ['Preparar la prueba','Limitar el presupuesto','Leer los contadores','Interpretar'],
    `<text x="19" y="24">Comparación ilustrativa · A y B</text>
      <text x="19" y="64">Texto</text><text x="19" y="113">Tiempo</text>
      <rect x="98" y="47" width="222" height="32" fill="#294567" rx="4"/>
      <rect x="98" y="97" width="222" height="32" fill="#294567" rx="4"/>
      <path d="M98 57 H235 M98 107 H235" stroke="#80edc4" stroke-width="6" data-state="a"/>
      <path d="M98 69 H235 M98 119 H235" stroke="#ffdb91" stroke-width="6" data-state="b"/>
      <text x="19" y="155" data-state="label"></text>`,
    (svg, stage, choice) => {
      const byTime = choice === 'time';
      const a = svg.querySelector('[data-state=a]');
      const b = svg.querySelector('[data-state=b]');
      a.setAttribute('opacity', stage >= 2 ? '1' : '0');
      b.setAttribute('opacity', stage >= 2 ? '1' : '0');
      b.setAttribute('d', byTime ? 'M98 69 H180 M98 119 H235' : 'M98 69 H235 M98 119 H292');
      svg.querySelector('[data-state=label]').textContent = stage >= 2 ? 'A en verde · B en amarillo' : 'Las barras aparecen al comparar';
      if (stage === 0) return 'El ejemplo supone que B tarda más por cada lote del mismo tamaño. Las barras no son medidas del artículo.';
      if (stage === 1) return byTime ? 'Se detienen ambos entrenamientos al mismo tiempo.' : 'Se detienen ambos entrenamientos tras procesar la misma cantidad de texto.';
      if (stage === 2) return byTime ? 'B ha procesado menos texto.' : 'B ha necesitado más tiempo.';
      return 'El presupuesto elegido responde a una pregunta distinta. Para saber cuál predice mejor todavía hay que medir la pérdida de validación.';
    }
  );

  mount(
    'videogear30', 'Comprobar el cambio y su reversión',
    'Predice si basta con ver una etiqueta azul al final del vídeo.',
    'Secuencia ilustrada', [['executed','Cambiar a rojo y volver a azul'],['static','Etiqueta azul en todo el vídeo']],
    ['Estado inicial','Primera edición','Deshacer','Veredicto'],
    `<rect x="17" y="43" width="95" height="66" rx="8" fill="#294567"/>
      <rect x="132" y="43" width="95" height="66" rx="8" fill="#294567"/>
      <rect x="247" y="43" width="95" height="66" rx="8" fill="#294567"/>
      <text x="28" y="30">Inicial</text><text x="143" y="30">Edición</text><text x="258" y="30">Deshacer</text>
      <rect x="38" y="65" width="52" height="22" rx="3" fill="#61a9ff"/>
      <rect x="153" y="65" width="52" height="22" rx="3" data-state="edit"/>
      <rect x="268" y="65" width="52" height="22" rx="3" fill="#61a9ff" data-state="undo"/>
      <text x="18" y="145" data-state="verdict"></text>`,
    (svg, stage, choice) => {
      const changed = choice === 'executed';
      const edit = svg.querySelector('[data-state=edit]');
      edit.setAttribute('fill', changed ? '#ff817d' : '#61a9ff');
      edit.setAttribute('opacity',stage >= 1 ? '1' : '0');
      svg.querySelector('[data-state=undo]').setAttribute('opacity',stage >= 2 ? '1' : '0');
      svg.querySelector('[data-state=verdict]').textContent = stage < 3 ? 'Objetivo: azul → rojo → azul' : changed ? 'Se observaron ambos cambios' : 'Falló la primera edición';
      if (stage === 0) return 'Ambos ejemplos comienzan con la etiqueta azul.';
      if (stage === 1) return changed ? 'La primera instrucción se ve: la etiqueta pasa a rojo.' : 'La etiqueta permanece azul. Falta el cambio solicitado.';
      if (stage === 2) return 'La etiqueta termina azul en los dos ejemplos.';
      return changed ? 'La condición ilustrada se cumple de principio a fin.' : 'El final coincide, pero la secuencia completa falla porque el paso rojo nunca ocurrió.';
    }
  );
})();
