(() => {
  const css = document.createElement('style');
  css.textContent = `
    .d25 label { display:block; margin:.6rem 0 }
    .d25 select,.d25 button { margin:.25rem; padding:.45rem; color:#eaf2ff; background:#142843; border:1px solid #7996b6; border-radius:.4rem }
    .d25 :focus-visible { outline:2px solid #ffd47e; outline-offset:2px }
    .d25 svg { display:block; width:100%; max-height:290px; background:#101f33; border-radius:.65rem }
    .d25 svg text { fill:#eaf2ff; font:14px system-ui }
    .d25 [aria-current="step"] { color:#80edc4; font-weight:700 }
    .d25 ol { display:flex; flex-wrap:wrap; gap:.3rem 1.4rem; margin:.7rem 0; padding-left:1.55rem }
    .d25 svg rect,.d25 svg path { transition:fill .35s ease, opacity .35s ease, stroke .35s ease }
    @media(prefers-reduced-motion:reduce){.d25 svg rect,.d25 svg path{transition:none}}
  `;
  document.head.append(css);

  function mount(id, title, prompt, label, options, stages, diagram, render) {
    const root = document.getElementById(id);
    if (!root) return;
    root.classList.add('d25');
    root.innerHTML = `
      <h3>${title}</h3><p>${prompt}</p>
      <p class="muted">Simulación conceptual. No reproduce resultados experimentales ni ejecuta el modelo del artículo.</p>
      <label>${label} <select>${options.map(([value, name]) => `<option value="${value}">${name}</option>`).join('')}</select></label>
      <div class="d25-controls">${['Reproducir','Pausar','Avanzar','Reiniciar'].map(name => `<button type="button">${name}</button>`).join('')}</div>
      <ol aria-label="Etapas">${stages.map(stage => `<li>${stage}</li>`).join('')}</ol>
      <svg viewBox="0 0 360 200" role="img" aria-label="${title}">${diagram}</svg>
      <p class="result" aria-live="polite"></p>`;
    const select = root.querySelector('select');
    const plot = root.querySelector('svg');
    const stageList = root.querySelectorAll('li');
    const result = root.querySelector('.result');
    const [play, pause, next, reset] = root.querySelectorAll('button');
    let stage = 0;
    let timer = null;
    function stop() {
      clearInterval(timer);
      timer = null;
    }
    function paint() {
      stageList.forEach((item, index) => item.setAttribute('aria-current', index === stage ? 'step' : 'false'));
      play.disabled = timer !== null;
      pause.disabled = timer === null;
      next.disabled = stage === stages.length - 1;
      result.textContent = render(plot, stage, select.value);
    }
    function advance() {
      stage = Math.min(stage + 1, stages.length - 1);
      if (stage === stages.length - 1) stop();
      paint();
    }
    function restart() {
      stop();
      stage = 0;
      paint();
    }
    play.onclick = () => {
      if (stage === stages.length - 1) stage = 0;
      timer = setInterval(advance, 1150);
      paint();
    };
    pause.onclick = () => { stop(); paint(); };
    next.onclick = () => { stop(); advance(); };
    reset.onclick = restart;
    select.onchange = restart;
    paint();
  }

  const grid = Array.from({length:35}, (_, index) =>
    `<rect data-cell="${index}" x="${22 + index % 7 * 28}" y="${33 + Math.floor(index / 7) * 28}" width="24" height="24" rx="3"/>`
  ).join('');
  mount(
    'convreach25', 'Hasta dónde llega un filtro local',
    'Predice si la celda central podrá incorporar el detalle amarillo al repetir el mismo filtro.',
    'Posición del detalle', [['near','A un paso del centro'],['far','A tres pasos del centro']],
    ['Punto de partida','Una pasada','Dos pasadas','Tres pasadas'],
    grid + '<text x="231" y="52">Pesos guardados</text><rect x="232" y="63" width="70" height="28" rx="4" fill="#32627f"/><text x="246" y="82">Filtro A</text><text x="231" y="121" data-passes></text>',
    (plot, stage, position) => {
      const offset = position === 'near' ? 1 : 3;
      plot.querySelectorAll('[data-cell]').forEach((cell, index) => {
        const x = index % 7, y = Math.floor(index / 7);
        const distance = Math.max(Math.abs(x - 3), Math.abs(y - 2));
        const detail = x === 3 + offset && y === 2;
        cell.setAttribute('fill', detail ? '#ffd47e' : distance <= stage ? '#43a893' : '#263e57');
        cell.setAttribute('stroke', distance === 0 ? '#fff' : detail && distance <= stage ? '#80edc4' : 'none');
        cell.setAttribute('stroke-width', '2');
      });
      plot.querySelector('[data-passes]').textContent = 'Pasadas: ' + stage;
      if (stage === 0) return 'El contorno blanco marca la celda central. Todavía no ha combinado información de sus vecinas.';
      if (stage < offset) return 'El filtro amplió la zona de influencia. El detalle amarillo todavía queda fuera del alcance de la celda central.';
      return 'El detalle amarillo ya está al alcance del centro a través de vecinos intermedios. Cada pasada usa los mismos pesos y añade cálculo.';
    }
  );

  const experts = ['A','B','C','D'].map((name, i) => {
    const x = 25 + i * 84;
    return `<g data-expert="${name}"><rect x="${x}" y="67" width="59" height="42" rx="7"/><text x="${x + 24}" y="93">${name}</text></g>`;
  }).join('');
  mount(
    'nestedmoe25', 'Qué actualización llega a los expertos compartidos',
    'Predice qué ocurre con la aportación del modelo grande sobre A y B cuando el pequeño acierta.',
    'Respuesta del modelo pequeño', [['pass','Acierta una respuesta verificable'],['fail','No supera la verificación']],
    ['Elegir tamaños','Comprobar respuesta','Aplicar la regla','Interpretar'],
    '<text x="20" y="29">Modelo pequeño: A y B</text><text x="20" y="49">Modelo grande: A, B, C y D</text>' +
    experts + '<text x="20" y="140" data-update></text><text x="20" y="169">Amarillo: aporte directo del grande bloqueado</text>',
    (plot, stage, choice) => {
      const protect = choice === 'pass' && stage >= 2;
      plot.querySelectorAll('[data-expert] rect').forEach((rect, index) => {
        rect.setAttribute('fill', index < 2 ? protect ? '#795b20' : '#26776f' : '#325775');
        rect.setAttribute('stroke', protect && index < 2 ? '#ffd47e' : '#a1bedc');
        rect.setAttribute('stroke-width', '2');
      });
      plot.querySelector('[data-update]').textContent = stage < 2 ? 'Actualización pendiente' : protect ? 'A y B: aporte del grande bloqueado' : 'A y B: ambos tamaños pueden aportar';
      if (stage === 0) return 'Los tamaños comparten A y B. C y D son exclusivos del grande en este dibujo.';
      if (stage === 1) return choice === 'pass' ? 'El pequeño coincide con la respuesta verificable.' : 'La respuesta del pequeño no pasa la verificación.';
      return protect
        ? 'Para este ejemplo, se bloquea el ajuste directo del grande en A y B. El aporte del pequeño se conserva y el grande aún puede ajustar C y D.'
        : 'No se activa el bloqueo. Los expertos compartidos pueden recibir aportaciones directas de ambos tamaños.';
    }
  );
})();
