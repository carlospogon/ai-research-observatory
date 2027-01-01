(() => {
  const style = document.createElement('style');
  style.textContent = `
    .d0101 button,.d0101 select { margin:.3rem; padding:.45rem; color:#eaf2ff; background:#142843; border:1px solid #7996b6; border-radius:.4rem }
    .d0101 :focus-visible { outline:2px solid #ffdb91; outline-offset:2px }
    .d0101 svg { display:block; width:100%; max-height:270px; background:#101f33; border-radius:.65rem }
    .d0101 svg text { fill:#edf5ff; font:14px system-ui }
    .d0101 .lit { opacity:1 }
    .d0101 svg [data-state] { transition:opacity .4s ease, transform .45s ease }
    .d0101 ol { display:flex; flex-wrap:wrap; gap:.3rem 1.6rem; padding-left:1.55rem }
    .d0101 [aria-current="step"] { color:#80edc4; font-weight:700 }
    @media(prefers-reduced-motion:reduce){.d0101 svg [data-state]{transition:none}}
  `;
  document.head.append(style);

  function mount(id, title, prompt, selector, options, stages, scene, draw) {
    const root = document.getElementById(id);
    if (!root) return;
    root.classList.add('d0101');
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
    'regression01', '¿Qué repetirías tras la primera tanda?',
    'Tres tipos de correo pasan por ambas versiones del agente. Predice qué casos volverás a probar con cada estrategia.',
    'Estrategia de pruebas', [['fixed','Repeticiones por igual'],['adaptive','Repeticiones según la primera tanda']],
    ['Preparar los casos','Observar la primera tanda','Asignar repeticiones','Interpretar las señales'],
    `
      <text x="15" y="24">Pregunta</text><text x="147" y="24">Primera tanda</text><text x="267" y="24">Repetir</text>
      <g fill="#172d47"><rect x="10" y="36" width="340" height="32" rx="5"/><rect x="10" y="76" width="340" height="32" rx="5"/><rect x="10" y="116" width="340" height="32" rx="5"/></g>
      <text x="19" y="57">Factura directa</text><text x="19" y="97">Factura reenviada</text><text x="19" y="137">Consulta general</text>
      <g data-state="pilot"><text x="151" y="57">Coinciden</text><text x="151" y="97">Discrepan</text><text x="151" y="137">Coinciden</text></g>
      <g data-state="repeat" fill="#80edc4">
        <circle data-state="direct" cx="279" cy="52" r="5"/>
        <circle cx="279" cy="92" r="5"/><circle data-state="extra" cx="305" cy="92" r="5"/><circle data-state="more" cx="331" cy="92" r="5"/>
        <circle data-state="general" cx="279" cy="132" r="5"/>
      </g>
    `,
    (svg, stage, choice) => {
      const part = name => svg.querySelector('[data-state="' + name + '"]');
      const adaptive = choice === 'adaptive';
      part('pilot').setAttribute('opacity', stage >= 1 ? '1' : '0');
      part('repeat').setAttribute('opacity', stage >= 2 ? '1' : '0');
      for (const name of ['direct','general']) part(name).setAttribute('opacity', adaptive ? '0' : '1');
      for (const name of ['extra','more']) part(name).setAttribute('opacity', adaptive ? '1' : '0');
      return [
        'Se comparan las dos versiones en los mismos tipos de correo.',
        'Solo las facturas reenviadas muestran discrepancias en esta primera tanda ficticia.',
        adaptive ? 'Con el mismo presupuesto ilustrativo, la segunda tanda dedica más repeticiones al caso dudoso.' : 'La segunda tanda dedica una repetición a cada caso.',
        adaptive ? 'Repetir el caso dudoso aporta más información sobre él. Una primera tanda corta puede pasar por alto otros casos.' : 'El reparto uniforme conserva información sobre los tres casos, con menos repeticiones para el caso dudoso.'
      ][stage];
    }
  );
})();
