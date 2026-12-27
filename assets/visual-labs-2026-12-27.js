(() => {
  const style = document.createElement('style');
  style.textContent = `
    .d27 button,.d27 select { margin:.3rem; padding:.45rem; color:#eaf2ff; background:#142843; border:1px solid #7996b6; border-radius:.4rem }
    .d27 :focus-visible { outline:2px solid #ffdb91; outline-offset:2px }
    .d27 svg { display:block; width:100%; max-height:270px; background:#101f33; border-radius:.65rem }
    .d27 svg text { fill:#edf5ff; font:14px system-ui }
    .d27 .lit { opacity:1 }
    .d27 svg [data-state] { transition:opacity .4s ease, transform .45s ease }
    .d27 ol { display:flex; flex-wrap:wrap; gap:.3rem 1.6rem; padding-left:1.55rem }
    .d27 [aria-current="step"] { color:#80edc4; font-weight:700 }
    @media(prefers-reduced-motion:reduce){.d27 svg [data-state]{transition:none}}
  `;
  document.head.append(style);

  function mount(id, title, prompt, selector, options, stages, scene, draw) {
    const root = document.getElementById(id);
    if (!root) return;
    root.classList.add('d27');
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
    'streamfork27', 'Un vídeo, dos condiciones de aviso',
    'Predice qué solicitud despertará al generador en cada fotograma.',
    'Orden en el vídeo', [['piece','Primero aparece la pieza'],['gesture','Primero aparece el gesto']],
    ['Recibir vídeo','Codificar una vez','Evaluar cada rama','Procesar el siguiente fotograma'],
    `<rect x="14" y="46" width="100" height="74" rx="8" fill="#294567"/>
      <text x="24" y="72">Vídeo común</text><text x="24" y="99" data-state="input"></text>
      <path d="M115 82 H145 L178 48 M145 82 L178 117" stroke="#90aac9" fill="none"/>
      <rect x="180" y="22" width="165" height="52" rx="8" fill="#294567"/>
      <rect x="180" y="93" width="165" height="52" rx="8" fill="#294567"/>
      <text x="190" y="43">A · Aparece una pieza</text><text x="190" y="62" data-state="a"></text>
      <text x="190" y="115">B · Aparece un gesto</text><text x="190" y="134" data-state="b"></text>`,
    (svg, stage, choice) => {
      const firstIsPiece = choice === 'piece';
      const frameIsPiece = stage === 3 ? !firstIsPiece : firstIsPiece;
      svg.querySelector('[data-state=input]').textContent = stage === 0 ? 'Entrante' : frameIsPiece ? 'Pieza' : 'Gesto';
      for (const [name, match] of [['a',frameIsPiece],['b',!frameIsPiece]]) {
        const label = svg.querySelector('[data-state='+name+']');
        label.textContent = stage < 2 ? 'Pendiente' : match ? 'Generar aviso' : stage === 3 ? 'Aviso ya enviado' : 'Esperar';
        label.previousElementSibling.style.fill = stage >= 2 && match ? '#80edc4' : '';
      }
      if (stage === 0) return 'El monitor debe observar una sola señal de vídeo para responder a dos solicitudes.';
      if (stage === 1) return 'La representación del fotograma se calcula una vez y está disponible para ambas ramas.';
      if (stage === 2) return frameIsPiece ? 'La rama de la pieza activa el generador. La del gesto espera.' : 'La rama del gesto activa el generador. La de la pieza espera.';
      return frameIsPiece ? 'La pieza aparece en el segundo fotograma y activa el aviso pendiente.' : 'El gesto aparece en el segundo fotograma y activa el aviso pendiente.';
    }
  );

  mount(
    'seasoned27', 'Buscar un objeto cuando cambia la rutina',
    'Predice adónde enviará al robot cada pista cuando la reunión se alarga.',
    'Pistas disponibles', [['clock','Historial y hora'],['event','Historial, hora y actividad']],
    ['Recordar el patrón','Observar el cambio','Predecir ubicación','Revelar ubicación'],
    `<rect x="20" y="44" width="125" height="72" rx="8" fill="#294567"/>
      <rect x="218" y="44" width="125" height="72" rx="8" fill="#294567"/>
      <text x="50" y="69">Armario</text><text x="257" y="69">Mesa</text>
      <circle cx="80" cy="93" r="10" fill="#80edc4" data-state="prediction"/>
      <rect x="54" y="91" width="23" height="13" rx="3" fill="#ffdb91" data-state="actual"/>
      <text x="20" y="148" data-state="activity"></text>`,
    (svg, stage, choice) => {
      const predictsTable = choice === 'event';
      const marker = svg.querySelector('[data-state=prediction]');
      marker.style.transform = predictsTable ? 'translateX(197px)' : 'translateX(0)';
      marker.setAttribute('opacity', stage >= 2 ? '1' : '0');
      const actual = svg.querySelector('[data-state=actual]');
      actual.style.transform = 'translateX(197px)';
      actual.setAttribute('opacity', stage === 3 ? '1' : '0');
      svg.querySelector('[data-state=activity]').textContent = [
        '18:00 habitual · proyector recogido',
        predictsTable ? '18:00 hoy · la reunión sigue' : '18:00 hoy · actividad desconocida',
        predictsTable ? 'Predicción · sobre la mesa' : 'Predicción · en el armario',
        'Observación · el proyector sigue en la mesa'
      ][stage];
      if (stage === 0) return 'Según el historial de esta sala ficticia, a las seis el proyector suele estar guardado.';
      if (stage === 1) return predictsTable ? 'Hoy la reunión sigue a las seis. El registro de actividades informa del cambio.' : 'El sistema conoce la hora. No recibe la actividad que está ocurriendo.';
      if (stage === 2) return predictsTable ? 'La actividad registrada apoya buscar el proyector en la mesa.' : 'La pauta habitual apoya buscar el proyector en el armario.';
      return predictsTable ? 'El registro de actividad orientó la búsqueda en este ejemplo.' : 'El horario habitual dejó de ser una pista fiable en este ejemplo.';
    }
  );
})();
