(() => {
  const style = document.createElement('style');
  style.textContent = `
    .d26 button,.d26 select { margin:.3rem; padding:.45rem; color:#eaf2ff; background:#142843; border:1px solid #7996b6; border-radius:.4rem }
    .d26 :focus-visible { outline:2px solid #ffdb91; outline-offset:2px }
    .d26 svg { display:block; width:100%; max-height:270px; background:#101f33; border-radius:.65rem }
    .d26 svg text { fill:#edf5ff; font:14px system-ui }
    .d26 .lit { opacity:1 }
    .d26 svg [data-state] { transition:opacity .4s ease, transform .45s ease }
    .d26 ol { display:flex; flex-wrap:wrap; gap:.3rem 1.6rem; padding-left:1.55rem }
    .d26 [aria-current="step"] { color:#80edc4; font-weight:700 }
    @media(prefers-reduced-motion:reduce){.d26 svg [data-state]{transition:none}}
  `;
  document.head.append(style);

  function mount(id, title, prompt, selector, options, stages, scene, draw) {
    const root = document.getElementById(id);
    if (!root) return;
    root.classList.add('d26');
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
    'reader26', 'Del pronóstico al desenlace',
    'Predice qué texto permite al lector identificar mejor el desenlace del ejemplo.',
    'Texto del asistente', [['vague','«Habrá algunos cambios»'],['specific','«Es probable que el inicio se aplace»']],
    ['Pronóstico','Pregunta del lector','Desenlace','Comparación'],
    `<rect x="14" y="40" width="93" height="70" rx="8" fill="#294567"/>
      <rect x="134" y="40" width="93" height="70" rx="8" fill="#294567"/>
      <rect x="253" y="40" width="93" height="70" rx="8" fill="#294567"/>
      <path d="M108 76 H131 l-6 -5 m6 5 l-6 5 M228 76 H251 l-6 -5 m6 5 l-6 5" stroke="#90aac9" fill="none"/>
      <text x="23" y="64">Pronóstico</text><text x="144" y="64">Lector</text><text x="263" y="64">Registro</text>
      <text x="23" y="93" data-state="forecast"></text><text x="144" y="93" data-state="reader"></text><text x="263" y="93" data-state="event"></text>
      <text x="15" y="144" data-state="comparison"></text>`,
    (svg, stage, choice) => {
      const specific = choice === 'specific';
      svg.querySelector('[data-state=forecast]').textContent = specific ? 'Aplazamiento' : 'Cambios';
      svg.querySelector('[data-state=reader]').textContent = stage < 1 ? '—' : specific ? 'Probable' : 'Indefinido';
      svg.querySelector('[data-state=event]').textContent = stage < 2 ? '—' : 'Se aplazó';
      svg.querySelector('[data-state=comparison]').textContent = stage < 3 ? 'Caso ficticio: fecha de inicio de un proyecto' : specific ? 'El lector contó con una pista concreta' : 'El lector recibió una pista demasiado vaga';
      if (stage === 0) return 'El asistente escribe el pronóstico antes de conocer qué ocurrió.';
      if (stage === 1) return 'El lector recibe una pregunta verificable: ¿se aplazó el inicio?';
      if (stage === 2) return 'El registro posterior confirma el aplazamiento en este ejemplo.';
      return specific ? 'El texto orienta al lector hacia el desenlace observado. El paper puntúa probabilidades, mientras que la escena solo muestra una comparación cualitativa.' : 'El texto deja abierta la pregunta importante. El paper puntúa probabilidades frente al resultado conocido.';
    }
  );

  mount(
    'wam26', 'Acciones y vídeo en dos fases',
    'Predice en qué fase aparece el fotograma futuro al enseñar a un brazo a mover un cubo.',
    'Objetivo de entrenamiento', [['actions','Acciones de la demostración'],['video','Acciones y vídeo futuro']],
    ['Observar','Aprender','Cambiar de fase','Ejecutar'],
    `<text x="16" y="30" data-state="phase"></text>
      <path d="M31 122 H328" stroke="#7291ac" stroke-width="2"/>
      <path d="M44 120 V84 L83 53 L116 67 V91" fill="none" stroke="#7ee7d1" stroke-width="8" stroke-linecap="round"/>
      <rect x="106" y="101" width="21" height="20" rx="3" fill="#63a3df" data-state="cube"/>
      <rect x="269" y="96" width="55" height="24" rx="4" fill="none" stroke="#a8c1d9" stroke-dasharray="4 3"/>
      <g data-state="future"><rect x="252" y="47" width="86" height="43" rx="6" fill="#79591f"/><text x="263" y="72">Vídeo futuro</text></g>
      <text x="16" y="153" data-state="output"></text>`,
    (svg, stage, choice) => {
      const auxiliary = stage === 1 && choice === 'video';
      svg.querySelector('[data-state=future]').setAttribute('opacity', auxiliary ? '1' : '0');
      svg.querySelector('[data-state=cube]').style.transform = stage === 3 ? 'translateX(179px)' : 'translateX(0)';
      svg.querySelector('[data-state=phase]').textContent = stage < 2 ? 'Entrenamiento' : 'Ejecución';
      svg.querySelector('[data-state=output]').textContent = ['Observación actual','Objetivos de aprendizaje','Entrada: observación actual','Salida: movimiento del brazo'][stage];
      if (stage === 0) return 'Los dos enfoques parten de una demostración que registra la escena y el movimiento.';
      if (stage === 1) return auxiliary ? 'El modelo aprende del movimiento demostrado y también del fotograma futuro registrado.' : 'En este escenario, el movimiento demostrado es el único objetivo.';
      if (stage === 2) return 'Durante la ejecución, ninguna variante de esta comparación produce vídeo futuro.';
      return 'El movimiento dibujado es ilustrativo. Comparar ambos entrenamientos requiere medir el éxito en ensayos como los del estudio.';
    }
  );
})();
