(() => {
  const stages = ['Observar', 'Intervenir', 'Comparar', 'Interpretar'];
  const style = document.createElement('style');
  style.textContent = `
    .d24-choices,.d24-controls,.d24-timeline { display:flex; flex-wrap:wrap; gap:.6rem; margin:.8rem 0 }
    .d24-choices label { display:grid; gap:.3rem; min-width:min(100%, 13rem) }
    .d24 button,.d24 select { font:inherit; color:inherit; background:#132a43; border:1px solid #6b8bae; border-radius:.45rem; padding:.45rem .65rem }
    .d24 button:disabled { opacity:.55 }
    .d24 button:focus-visible,.d24 select:focus-visible { outline:2px solid #facc66; outline-offset:3px }
    .d24-timeline { list-style:none; padding:0 }
    .d24-timeline li { padding:.35rem .5rem; border-bottom:2px solid #587798 }
    .d24-timeline [aria-current="step"] { border-color:#76ebc3; font-weight:700 }
    .d24 svg { display:block; width:100%; max-height:310px; background:#101f33; border-radius:.75rem; color:#eaf2ff }
    .d24 svg text { fill:currentColor; font: 15px system-ui, sans-serif }
    .d24-moving { transition:transform 450ms ease }
    @media(prefers-reduced-motion:reduce) { .d24-moving { transition:none } }
  `;
  document.head.append(style);

  function mount(id, title, instruction, choices, render, timeline = stages) {
    const host = document.getElementById(id);
    if (!host) return;
    host.classList.add('d24');
    host.innerHTML = `
      <h3>${title}</h3><p>${instruction}</p>
      <p class="muted">Simulación conceptual. No reproduce datos empíricos ni ejecuta el modelo del artículo.</p>
      <div class="d24-choices"></div>
      <div class="d24-controls">
        <button type="button" data-action="play">Reproducir</button>
        <button type="button" data-action="pause">Pausar</button>
        <button type="button" data-action="next">Avanzar</button>
        <button type="button" data-action="reset">Reiniciar</button>
      </div>
      <ol class="d24-timeline" aria-label="Etapas">${timeline.map(label => `<li>${label}</li>`).join('')}</ol>
      <svg viewBox="0 0 360 204" role="img" aria-label="${title}"></svg>
      <p class="result" aria-live="polite"></p>`;
    const plot = host.querySelector('svg');
    const result = host.querySelector('.result');
    const controls = host.querySelector('.d24-controls');
    const settings = choices.map(([label, ...options]) => {
      const wrapper = document.createElement('label');
      const select = document.createElement('select');
      wrapper.append(label, select);
      for (const [value, caption] of options) select.add(new Option(caption, value));
      host.querySelector('.d24-choices').append(wrapper);
      return select;
    });
    const markers = host.querySelectorAll('.d24-timeline li');
    let step = 0;
    let timer = null;
    function stop() {
      clearInterval(timer);
      timer = null;
    }
    function update() {
      markers.forEach((marker, index) => {
        marker.setAttribute('aria-current', index === step ? 'step' : 'false');
      });
      controls.querySelector('[data-action="play"]').disabled = timer !== null;
      controls.querySelector('[data-action="pause"]').disabled = timer === null;
      controls.querySelector('[data-action="next"]').disabled = step === timeline.length - 1;
      result.textContent = render(plot, step, ...settings.map(select => select.value));
    }
    function next() {
      step = Math.min(step + 1, timeline.length - 1);
      if (step === timeline.length - 1) stop();
      update();
    }
    function reset() {
      stop();
      step = 0;
      update();
    }
    settings.forEach(select => select.addEventListener('change', reset));
    controls.addEventListener('click', event => {
      switch (event.target.dataset.action) {
        case 'play':
          stop();
          if (step === timeline.length - 1) step = 0;
          timer = setInterval(next, 1050);
          update();
          break;
        case 'pause': stop(); update(); break;
        case 'next': stop(); next(); break;
        case 'reset': reset(); break;
      }
    });
    update();
  }

  mount(
    'worldmemory24', 'La fuente fuera de vista',
    'Predice si el agente mantendrá su rumbo. Compara una edición que gira el recuerdo del trayecto con un cambio que conserva esa información.',
    [
      ['Escenario', ['forage', 'Busca recursos'], ['sated', 'Está saciado y ya regresa']],
      ['Intervención', ['control', 'Cambio de control'], ['rotate', 'Girar el recuerdo del trayecto']]
    ],
    (plot, step, scenario, edit) => {
      const returning = scenario === 'sated';
      const turns = !returning && edit === 'rotate';
      const start = [176, 112];
      const target = returning ? [105, 112] : turns ? [176, 59] : [247, 112];
      const [x, y] = step >= 2 ? target : start;
      if (!plot.firstElementChild) {
        plot.innerHTML = `
          <path d="M92 112 H266 M176 49 V174" stroke="#36516d" stroke-width="24" fill="none"/>
          <path d="M108 112 H172" stroke="#91acd0" stroke-dasharray="4 5"/>
          <text x="17" y="188">Fuente fuera de vista</text>
          <path d="M59 118 Q41 144 59 147 Q77 144 59 118" fill="#68b7ff"/>
          <path data-route fill="none" stroke="#76ebc3" stroke-width="3"/>
          <path data-memory fill="none" stroke="#facc66" stroke-width="3"/>
          <g class="d24-moving" data-agent><circle r="13" fill="#eaf2ff"/><circle r="5" fill="#132a43"/></g>
          <text data-label x="17" y="28"></text>`;
      }
      const memory = step > 0 && edit === 'rotate' ? 'M176 97 V56 l-6 7 m6 -7 l6 7' : 'M190 99 H241 l-7 -6 m7 6 l-7 6';
      plot.querySelector('[data-memory]').setAttribute('d', memory);
      plot.querySelector('[data-route]').setAttribute('d', step >= 2 ? `M176 112 L${x} ${y}` : '');
      plot.querySelector('[data-agent]').style.transform = `translate(${x}px, ${y}px)`;
      plot.querySelector('[data-label]').textContent = returning ? 'Conducta previa: regreso' : 'Conducta previa: exploración';
      if (step === 0) return 'El agente se alejó de la fuente y ya no la ve. La flecha amarilla representa la dirección que conserva del trayecto reciente.';
      if (step === 1) return edit === 'rotate' ? 'La intervención gira la dirección recordada. La posición del agente todavía es la misma.' : 'La intervención de control deja la dirección recordada intacta.';
      if (returning) return 'En este escenario el agente mantiene el regreso. En los mapas estructurados del estudio, los agentes saciados que ya regresaban apenas siguieron la rotación.';
      return turns ? 'El agente cambia de rumbo al girar el recuerdo. La escena ilustra el patrón observado en agentes que buscaban recursos.' : 'El agente continúa en su rumbo. El control ilustra por qué importa qué información cambia en la memoria.';
    }
  );

  mount(
    'tactilebelief24', 'Orientar una pieza por contacto',
    'Predice si el siguiente contacto distingue la orientación de la pieza. Prueba a tocar una cara lisa o a buscar la pestaña.',
    [
      ['Posición oculta de la pestaña', ['left', 'Izquierda'], ['right', 'Derecha']],
      ['Movimiento elegido', ['flat', 'Tocar una cara lisa'], ['tab', 'Buscar la pestaña']]
    ],
    (plot, step, orientation, action) => {
      const resolved = step >= 2 && action === 'tab';
      const aligned = step === 3 && resolved;
      if (!plot.firstElementChild) {
        plot.innerHTML = `
          <text x="18" y="25">Orientaciones compatibles</text>
          <text x="242" y="25">Meta</text>
          <rect x="253" y="71" width="72" height="62" rx="8" fill="none" stroke="#76ebc3" stroke-dasharray="5 4"/>
          <rect x="324" y="92" width="11" height="20" rx="3" fill="none" stroke="#76ebc3"/>
          <g data-left class="d24-moving"><rect width="57" height="50" rx="7" fill="#477dac"/><rect x="-11" y="15" width="13" height="20" rx="3" fill="#facc66"/></g>
          <g data-right class="d24-moving"><rect width="57" height="50" rx="7" fill="#477dac"/><rect x="55" y="15" width="13" height="20" rx="3" fill="#facc66"/></g>
          <path data-finger d="M60 158 h45 l14 -22" fill="none" stroke="#eaf2ff" stroke-width="8" stroke-linecap="round"/>
          <text data-evidence x="18" y="192"></text>`;
      }
      const left = plot.querySelector('[data-left]');
      const right = plot.querySelector('[data-right]');
      left.style.opacity = resolved && orientation !== 'left' ? '.16' : '1';
      right.style.opacity = resolved && orientation !== 'right' ? '.16' : '1';
      left.style.transform = aligned && orientation === 'left' ? 'translate(317px,127px) rotate(180deg)' : 'translate(43px,77px)';
      right.style.transform = aligned && orientation === 'right' ? 'translate(260px,77px)' : 'translate(147px,77px)';
      const finger = plot.querySelector('[data-finger]');
      finger.style.visibility = step === 0 || aligned ? 'hidden' : 'visible';
      finger.setAttribute('d', action === 'flat' || step === 1 ? 'M52 161 H88 L119 136' : orientation === 'left' ? 'M14 157 H23 L37 113' : 'M160 157 H205 L214 113');
      plot.querySelector('[data-evidence]').textContent = aligned ? 'Pieza orientada hacia la meta' : resolved ? 'Contacto que distingue las dos hipótesis' : 'Las dos orientaciones siguen abiertas';
      if (step === 0) return 'El agarre inicial es compatible con la pestaña a ambos lados. Las dos piezas dibujadas representan hipótesis sobre una sola pieza.';
      if (step === 1) return action === 'flat' ? 'El dedo toca una superficie plana del cubo.' : 'El dedo explora el borde para localizar la pestaña.';
      if (!resolved) return 'La cara lisa aparece con ambas orientaciones. Sigue faltando evidencia para elegir el giro.';
      if (!aligned) return `El dedo detecta la pestaña a la ${orientation === 'left' ? 'izquierda' : 'derecha'}. La otra hipótesis queda atenuada.`;
      return 'Con la orientación resuelta, la mano puede alinear la pestaña con la meta de esta escena.';
    },
    ['Estimar', 'Mover el dedo', 'Actualizar', 'Orientar']
  );
})();
