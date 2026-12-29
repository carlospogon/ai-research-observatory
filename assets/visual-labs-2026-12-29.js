(() => {
  const style = document.createElement('style');
  style.textContent = `
    .d29 button,.d29 select { margin:.3rem; padding:.45rem; color:#eaf2ff; background:#142843; border:1px solid #7996b6; border-radius:.4rem }
    .d29 :focus-visible { outline:2px solid #ffdb91; outline-offset:2px }
    .d29 svg { display:block; width:100%; max-height:270px; background:#101f33; border-radius:.65rem }
    .d29 svg text { fill:#edf5ff; font:14px system-ui }
    .d29 .lit { opacity:1 }
    .d29 svg [data-state] { transition:opacity .4s ease, transform .45s ease }
    .d29 ol { display:flex; flex-wrap:wrap; gap:.3rem 1.6rem; padding-left:1.55rem }
    .d29 [aria-current="step"] { color:#80edc4; font-weight:700 }
    @media(prefers-reduced-motion:reduce){.d29 svg [data-state]{transition:none}}
  `;
  document.head.append(style);

  function mount(id, title, prompt, selector, options, stages, scene, draw) {
    const root = document.getElementById(id);
    if (!root) return;
    root.classList.add('d29');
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
    'mogepa29', 'Elegir entre acierto y coste',
    'Predice qué alternativa sobrevive al comparar las dos metas y cuál encaja con tu prioridad.',
    'Prioridad del ejemplo', [['cost','Menor coste'],['accuracy','Mayor acierto']],
    ['Ver candidatos','Comparar objetivos','Quitar dominados','Elegir compromiso'],
    `<path d="M56 19 V132 H327" stroke="#90aac9" fill="none"/>
      <text x="12" y="16">Más acierto ↑</text><text x="220" y="155">Más coste →</text>
      <path d="M104 84 L239 43" stroke="#80edc4" fill="none" stroke-dasharray="4 4" data-state="front"/>
      <g data-state="a"><circle cx="104" cy="84" r="8" fill="#80edc4"/><text x="116" y="80">A</text></g>
      <g data-state="b"><circle cx="239" cy="43" r="8" fill="#80edc4"/><text x="252" y="39">B</text></g>
      <g data-state="c"><circle cx="201" cy="109" r="8" fill="#ffdb91"/><text x="214" y="113">C</text></g>
      <circle cx="104" cy="84" r="14" fill="none" stroke="#ffdb91" data-state="selection"/>`,
    (svg, stage, choice) => {
      const selection = svg.querySelector('[data-state=selection]');
      selection.style.transform = choice === 'accuracy' ? 'translate(135px,-41px)' : 'translate(0,0)';
      selection.setAttribute('opacity', stage === 3 ? '1' : '0');
      svg.querySelector('[data-state=c]').setAttribute('opacity', stage >= 2 ? '.22' : '1');
      svg.querySelector('[data-state=front]').setAttribute('opacity', stage >= 2 ? '1' : '0');
      if (stage === 0) return 'Cada punto es una instrucción ficticia. La posición únicamente indica un orden relativo entre opciones.';
      if (stage === 1) return 'A cuesta menos y acierta más que C. B acierta más que A, pero también cuesta más.';
      if (stage === 2) return 'A domina a C. A y B se conservan porque ninguna mejora ambos objetivos frente a la otra.';
      return choice === 'accuracy' ? 'Con prioridad al acierto se elige B entre estas opciones.' : 'Con prioridad al coste se elige A entre estas opciones.';
    }
  );

  mount(
    'ruar129', 'Un objetivo, dos referencias locales',
    'Predice qué cambia en la orden local cuando el brazo se monta al otro lado de la mesa.',
    'Montaje en el simulador', [['left','Brazo en el lado izquierdo'],['right','Brazo en el lado derecho']],
    ['Observar la mesa','Expresar el objetivo','Traducir al robot','Ejecutar'],
    `<text x="19" y="24" data-state="instruction"></text>
      <rect x="37" y="48" width="286" height="84" rx="8" fill="#294567"/>
      <path d="M180 64 V122 M79 107 H281" stroke="#90aac9" stroke-dasharray="4 4"/>
      <circle cx="180" cy="91" r="11" fill="#ffdb91"/><text x="145" y="146">Zona objetivo</text>
      <path d="M72 91 H166" stroke="#80edc4" stroke-width="3" data-state="route"/>
      <g data-state="arm"><rect x="59" y="78" width="28" height="26" rx="4" fill="#5eb9e6"/><path d="M72 93 l12 -16 l12 6" fill="none" stroke="#e8f9ff" stroke-width="3"/></g>`,
    (svg, stage, choice) => {
      const right = choice === 'right';
      const offset = stage === 3 ? 108 : right ? 216 : 0;
      svg.querySelector('[data-state=arm]').style.transform = 'translateX('+offset+'px)';
      const route = svg.querySelector('[data-state=route]');
      route.setAttribute('d', right ? 'M288 91 H194' : 'M72 91 H166');
      route.setAttribute('opacity', stage >= 2 ? '1' : '0');
      svg.querySelector('[data-state=instruction]').textContent = ['Distinto montaje del brazo','Objetivo común: centro de la mesa',right ? 'Orden local: avanzar hacia la izquierda' : 'Orden local: avanzar hacia la derecha','El extremo alcanza el objetivo ilustrado'][stage];
      if (stage === 0) return 'Cada montaje empieza desde un lado distinto. El círculo amarillo marca el mismo objetivo.';
      if (stage === 1) return 'El agente describe el objetivo en la referencia común de la mesa.';
      if (stage === 2) return right ? 'La conversión al montaje derecho debe dirigir el brazo hacia la izquierda en el dibujo.' : 'La conversión al montaje izquierdo debe dirigir el brazo hacia la derecha en el dibujo.';
      return 'El dibujo ilustra la traducción geométrica. El estudio entrena y evalúa por separado la capacidad de lograr la tarea con dinámicas distintas.';
    }
  );
})();
