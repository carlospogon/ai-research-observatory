(() => {
  const style = document.createElement('style');
  style.textContent = `
    .d0102 button,.d0102 select { margin:.3rem; padding:.45rem; color:#eaf2ff; background:#142843; border:1px solid #7996b6; border-radius:.4rem }
    .d0102 :focus-visible { outline:2px solid #ffdb91; outline-offset:2px }
    .d0102 svg { display:block; width:100%; max-height:270px; background:#101f33; border-radius:.65rem }
    .d0102 svg text { fill:#edf5ff; font:14px system-ui }
    .d0102 .lit { opacity:1 }
    .d0102 svg [data-state] { transition:opacity .4s ease, transform .45s ease }
    .d0102 ol { display:flex; flex-wrap:wrap; gap:.3rem 1.6rem; padding-left:1.55rem }
    .d0102 [aria-current="step"] { color:#80edc4; font-weight:700 }
    @media(prefers-reduced-motion:reduce){.d0102 svg [data-state]{transition:none}}
  `;
  document.head.append(style);

  function mount(id, title, prompt, selector, options, stages, scene, draw) {
    const root = document.getElementById(id);
    if (!root) return;
    root.classList.add('d0102');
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
    'flowcenter02', '¿Qué indica la recompensa?',
    'Dos imágenes parten de ruido parecido y muestran un cartel. Predice cuándo el lector automático dará una señal para ajustar el generador.',
    'Puntuación del lector', [['equal','Lee los dos carteles'],['different','Lee solo el cartel A']],
    ['Comparar muestras','Leer los carteles','Tomar una como referencia','Interpretar la actualización'],
    `
      <rect x="14" y="12" width="157" height="74" rx="8" fill="#172d47"/>
      <rect x="189" y="12" width="157" height="74" rx="8" fill="#172d47"/>
      <text x="26" y="36">Muestra A</text><text x="201" y="36">Muestra B</text>
      <text x="26" y="67">ENTRADA</text><text data-state="letters" x="201" y="67"></text>
      <g data-state="scores"><text x="26" y="109">Legible</text><text data-state="reading" x="201" y="109"></text></g>
      <path data-state="arrow" d="M259 126H103m9-7-9 7 9 7" fill="none" stroke="#80edc4" stroke-width="3"/>
      <text data-state="signal" x="26" y="152"></text>
    `,
    (svg, stage, choice) => {
      const part = name => svg.querySelector('[data-state="' + name + '"]');
      const equal = choice === 'equal';
      part('letters').textContent = equal ? 'ENTRADA' : 'EN7RΛD4';
      part('scores').setAttribute('opacity', stage >= 1 ? '1' : '0');
      part('reading').textContent = equal ? 'Legible' : 'Ilegible';
      part('arrow').setAttribute('opacity', stage >= 2 && !equal ? '1' : '0');
      part('signal').textContent = stage >= 2 ? (equal ? 'Sin diferencia de recompensa' : 'La recompensa favorece A frente a B') : '';
      return [
        'Se comparan dos muestras vecinas. El lector automático sirve de juez en este ejemplo.',
        equal ? 'El lector aprueba los dos carteles.' : 'El lector aprueba A y falla con B.',
        equal ? 'Al comparar con la otra muestra, ninguna recibe una ventaja por la recompensa.' : 'La comparación con B señala que A cumple mejor el criterio.',
        equal ? 'En el método del artículo, si todas las recompensas coinciden la actualización esperada se anula.' : 'FlowSEC usa muestras vecinas como referencia. La flecha ilustra la preferencia del ejemplo, sin representar un paso real del modelo.'
      ][stage];
    }
  );
})();
