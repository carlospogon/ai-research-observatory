(() => {
  const style = document.createElement('style');
  style.textContent = `
    .d31 button,.d31 select { margin:.3rem; padding:.45rem; color:#eaf2ff; background:#142843; border:1px solid #7996b6; border-radius:.4rem }
    .d31 :focus-visible { outline:2px solid #ffdb91; outline-offset:2px }
    .d31 svg { display:block; width:100%; max-height:270px; background:#101f33; border-radius:.65rem }
    .d31 svg text { fill:#edf5ff; font:14px system-ui }
    .d31 .lit { opacity:1 }
    .d31 svg [data-state] { transition:opacity .4s ease, transform .45s ease }
    .d31 ol { display:flex; flex-wrap:wrap; gap:.3rem 1.6rem; padding-left:1.55rem }
    .d31 [aria-current="step"] { color:#80edc4; font-weight:700 }
    @media(prefers-reduced-motion:reduce){.d31 svg [data-state]{transition:none}}
  `;
  document.head.append(style);

  function mount(id, title, prompt, selector, options, stages, scene, draw) {
    const root = document.getElementById(id);
    if (!root) return;
    root.classList.add('d31');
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
    'audit31', 'Dos copias para contrastar el registro',
    'El registro dice que se penalizó omitir la aclaración. Predice qué observarías si la preferencia del modelo cambia en el sentido esperado o en sentido contrario.',
    'Cambio observado', [['match','Favorece pedir aclaración'],['conflict','Favorece omitir la aclaración']],
    ['Leer el registro','Guardar la referencia','Comparar la segunda copia','Interpretar la señal'],
    `
      <text x="15" y="23">Preferencia al comparar dos respuestas</text>
      <rect x="14" y="36" width="145" height="93" rx="8" fill="#172d47"/>
      <rect x="201" y="36" width="145" height="93" rx="8" fill="#172d47"/>
      <text x="24" y="59">Antes</text><text x="212" y="59">Después</text>
      <g data-state="reference"><text x="24" y="89">Pedir / omitir</text><path d="M25 107H146" stroke="#7996b6" stroke-width="4"/></g>
      <path data-state="link" d="M165 87H194m-8-7 8 7-8 7" fill="none" stroke="#ffdb91" stroke-width="3"/>
      <g data-state="new"><text x="212" y="89">Pedir</text><text x="290" y="89">Omitir</text><circle data-state="marker" cx="230" cy="106" r="7" fill="#80edc4"/></g>
      <text data-state="verdict" x="15" y="154"></text>
    `,
    (svg, stage, choice) => {
      const part = name => svg.querySelector('[data-state="' + name + '"]');
      const agrees = choice === 'match';
      part('reference').setAttribute('opacity', stage >= 1 ? '1' : '0');
      part('link').setAttribute('opacity', stage >= 2 ? '1' : '0');
      part('new').setAttribute('opacity', stage >= 2 ? '1' : '0');
      part('marker').style.transform = stage >= 2 && !agrees ? 'translateX(80px)' : '';
      part('verdict').textContent = stage === 3 ? (agrees ? 'Dirección compatible' : 'Discrepancia que revisar') : '';
      return [
        'El registro declara una penalización por omitir la aclaración.',
        'Se comparan las mismas dos respuestas en la copia previa.',
        agrees ? 'La segunda copia se inclina hacia la aclaración.' : 'La segunda copia se inclina hacia la omisión.',
        agrees ? 'La dirección concuerda con la declaración. La comprobación se limita a este contraste.' : 'La dirección discrepa. La señal justifica revisar los datos y la regla de actualización.'
      ][stage];
    }
  );

  mount(
    'dsparse31', 'Del fragmento antiguo a la propuesta',
    'El asistente de programación quiere llamar a «abrir». Predice qué puede proponer según dónde esté la firma de la función.',
    'Dónde se explicó la llamada', [['far','En el contexto remoto'],['near','En el texto reciente']],
    ['Situar la pista','Seleccionar el fragmento','Proponer la llamada','Verificar la propuesta'],
    `
      <text x="15" y="25">Texto del contexto</text>
      <rect x="15" y="38" width="140" height="42" rx="7" fill="#172d47"/>
      <rect x="205" y="38" width="140" height="42" rx="7" fill="#172d47"/>
      <text x="26" y="64">Pasaje antiguo</text><text x="216" y="64">Pasaje reciente</text>
      <rect data-state="cue" x="16" y="39" width="138" height="40" rx="7" fill="none" stroke="#80edc4" stroke-width="3"/>
      <path data-state="route" fill="none" stroke="#61a9ff" stroke-width="3"/>
      <rect x="16" y="120" width="150" height="34" rx="7" fill="#172d47"/>
      <rect x="194" y="120" width="150" height="34" rx="7" fill="#172d47"/>
      <text data-state="draft" x="27" y="142">Asistente</text>
      <text data-state="verify" x="204" y="142">Modelo principal</text>
    `,
    (svg, stage, choice) => {
      const part = name => svg.querySelector('[data-state="' + name + '"]');
      const far = choice === 'far';
      part('cue').style.transform = far ? '' : 'translateX(190px)';
      part('route').setAttribute('d', far ? 'M86 81V117' : 'M275 81V98H86V117');
      part('route').setAttribute('opacity', stage >= 1 ? '1' : '0');
      part('draft').textContent = stage >= 2 ? 'abrir (ruta)' : 'Asistente';
      part('verify').textContent = stage >= 3 ? 'Propuesta verificada' : 'Modelo principal';
      return [
        far ? 'La firma de la función queda fuera del texto reciente.' : 'La firma está dentro del texto reciente.',
        far ? 'El asistente incorpora la pista lejana de la memoria del modelo principal.' : 'El asistente ya tiene la pista dentro de su ventana reciente.',
        'En este ejemplo, el asistente propone el nombre y el argumento.',
        'El modelo principal comprueba la propuesta antes de incorporar texto a la salida.'
      ][stage];
    }
  );
})();
