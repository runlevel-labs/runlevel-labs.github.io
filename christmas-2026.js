(() => {
  function showChristmas() {
    const brand = document.querySelector('.site-brand');
    const hero = document.querySelector('.hero-text');
    document.body.classList.add('christmas26');
    brand.insertAdjacentHTML('beforeend', `
      <svg class="x26-hat" aria-hidden="true" viewBox="0 0 64 48">
        <path fill="#a11936" d="M7 29Q6 0 25 4Q40 6 55 38L19 28L17 17Z"/>
        <path fill="#ed364c" d="M14 9Q29 -3 47 27Q33 20 18 24Q22 10 14 9Z"/>
        <path fill="#ff7780" d="M23 7Q30 6 38 18L25 12Z"/>
        <path fill="#dbe5f1" d="M13 24Q16 17 36 23T58 38Q57 47 49 43Q29 33 16 34Q10 32 13 24Z"/>
        <path fill="#fffaf0" d="M14 25Q18 17 38 24T57 38Q54 41 48 37Q33 29 17 29Q12 29 14 25Z"/>
        <circle cx="8" cy="29" r="8" fill="#e1e9f4"/><circle cx="8" cy="27" r="6.5" fill="#fffaf0"/>
      </svg>`);

    const lights = document.createElement('div');
    lights.className = 'x26-lights';
    lights.setAttribute('aria-hidden', 'true');
    lights.innerHTML = '<i><b></b><b></b><b></b><b></b></i>'.repeat(20);
    document.body.prepend(lights);

    hero.insertAdjacentHTML('beforeend', `
      <div class="x26-terminal" role="group" aria-label="Weihnachtsgruß">
        <div class="x26-command"><span>root@runlevel-labs:~#</span> christmas --enable</div>
        <div><b>[ OK ]</b> Weihnachtsmodus aktiviert</div>
        <div><b>[ OK ]</b> <span class="x26-status">Schneefall gestartet</span></div>
        <div><b>[ OK ]</b> Glühweinversorgung gesichert</div>
        <div class="x26-footer">
          <strong>Frohe Weihnachten!</strong>
          <button type="button" aria-label="Schneefall">Schnee</button>
        </div>
        <svg class="x26-tree" aria-hidden="true" viewBox="0 0 36 36" shape-rendering="crispEdges">
          <path fill="#ba8962" d="M16 29h4v5h-4z"/>
          <path fill="#228e80" d="M16 7h4v3h3v3h2v2h-3v2h3v2h3v3h-4v2h4v2h3v2h2v3H3v-3h2v-2h3v-2h4v-2H8v-3h3v-2h3v-2h-3v-2h2v-3h3z"/>
          <path fill="#52d9ad" d="M16 7h3v3h-2v2h-2v1h-4v-1h2v-2h3zM14 15h7v2h-5v2h-3v2H8v-2h3v-2h3zM12 22h12v2h-7v2h-5v2H8v2H3v-2h2v-2h3v-2h4z"/>
          <path fill="#ffdf91" d="M17 0h2v2h3v2h-2v2h-4V4h-2V2h3zM19 11h2v2h-2zM13 18h2v2h-2zM23 19h2v2h-2zM9 27h2v2H9zM21 25h2v2h-2z"/>
          <path fill="#ff6976" d="M15 13h2v2h-2zM18 17h2v2h-2zM14 24h2v2h-2zM26 27h2v2h-2z"/>
          <path fill="#e6f4ff" d="M4 10h1v3H4zM3 11h3v1H3zM29 5h1v3h-1zM28 6h3v1h-3zM32 17h1v1h-1zM6 4h1v1H6zM17 28h2v2h-2zM10 34h16v1H10z"/>
        </svg>
      </div>`);

    const terminal = hero.querySelector('.x26-terminal');
    const button = terminal.querySelector('button');
    const snow = document.createElement('div');
    snow.className = 'x26-snow';
    snow.setAttribute('aria-hidden', 'true');
    document.body.append(snow);

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const key = 'runlevel-snow-2026';
    let enabled = !motion.matches;
    try { enabled &&= localStorage.getItem(key) !== 'off'; } catch {}

    const status = terminal.querySelector('.x26-status');
    function render() {
      status.textContent = enabled ? 'Schneefall gestartet' : 'Schneefall pausiert';
      button.setAttribute('aria-pressed', String(enabled));
      button.textContent = enabled ? 'Schnee an' : 'Schnee aus';
      snow.hidden = !enabled || document.hidden;
      if (snow.hidden || snow.childElementCount) return;
      const count = Math.min(54, Math.ceil(innerWidth / 25) + 6);
      for (let i = 0; i < count; i++) {
        const flake = document.createElement('i');
        const duration = 16 + Math.random() * 18;
        flake.style.left = (i + Math.random()) * 100 / count + '%';
        flake.style.width = 1.5 + Math.random() * 2.5 + 'px';
        flake.style.opacity = 0.22 + Math.random() * 0.48;
        flake.style.animationDuration = duration + 's';
        flake.style.animationDelay = -Math.random() * duration + 's';
        snow.append(flake);
      }
    }

    button.onclick = () => {
      enabled = !enabled;
      try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
      render();
    };
    function reduceMotion() {
      if (motion.matches) {
        enabled = false;
        render();
      }
    }

    motion.addEventListener('change', reduceMotion);
    return {
      render,
      remove() {
        for (const node of [lights, snow, terminal, brand.querySelector('.x26-hat')]) node.remove();
        document.body.classList.remove('christmas26');
        motion.removeEventListener('change', reduceMotion);
      }
    };
  }

  let decorations;
  let timer;
  function checkDate() {
    clearTimeout(timer);
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const isChristmas = month === 11 || (month === 0 && now.getDate() < 7);

    if (isChristmas) {
      decorations ??= showChristmas();
      decorations.render();
    } else if (decorations) {
      decorations.remove();
      decorations = undefined;
    }

    const nextChange = isChristmas
      ? new Date(month === 11 ? year + 1 : year, 0, 7)
      : new Date(year, 11, 1);
    timer = setTimeout(checkDate, Math.min(nextChange - now, 86400000));
  }

  document.addEventListener('visibilitychange', checkDate);
  window.addEventListener('pageshow', checkDate);
  checkDate();
})();
