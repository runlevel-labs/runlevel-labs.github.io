(() => {
  // Europe/Berlin is on CET (UTC+01:00) on all three dates.
  const newYearStart = Date.parse('2026-12-31T00:00:00+01:00');
  const newYearMidnight = Date.parse('2027-01-01T00:00:00+01:00');
  const newYearEnd = Date.parse('2027-01-02T00:00:00+01:00');

  function playFireworks(onComplete) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;

    canvas.className = 'x26-fireworks';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);

    let width;
    let height;
    function resize() {
      width = Math.max(1, canvas.clientWidth);
      height = Math.max(1, canvas.clientHeight);
      const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4000000 / (width * height)));
      canvas.width = Math.ceil(width * scale);
      canvas.height = Math.ceil(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const bursts = [
      { x: .28, y: .29, delay: 0 },
      { x: .72, y: .36, delay: 1.3 },
      { x: .47, y: .21, delay: 2.7 },
      { x: .22, y: .42, delay: 4.1 },
      { x: .73, y: .25, delay: 5.6 }
    ];
    const colors = ['#7ebeff', '#5a8fff', '#ffcf79', '#ffe3a3'];
    const particles = bursts.map(() => Array.from({ length: 32 }, (_, index) => {
      const angle = (index + Math.random()) / 32 * 2 * Math.PI;
      const speed = 42 + Math.random() * 63;
      return {
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: .9 + Math.random() * 1.2,
        lifetime: 1.4 + Math.random() * .95,
        color: colors[index % colors.length]
      };
    }));

    const started = performance.now();
    let frame;
    function draw(now) {
      const elapsed = (now - started) / 1000;
      context.clearRect(0, 0, width, height);
      bursts.forEach(({ x, y, delay }, index) => {
        const age = elapsed - delay;
        if (age < 0 || age > 2.35) return;

        const spread = (1 - Math.exp(-1.5 * age)) / 1.5;
        for (const particle of particles[index]) {
          if (age >= particle.lifetime) continue;
          context.globalAlpha = .8 * (1 - age / particle.lifetime);
          context.fillStyle = particle.color;
          context.beginPath();
          context.arc(
            x * width + particle.vx * spread,
            y * height + particle.vy * spread + 14 * age * age,
            particle.radius, 0, 2 * Math.PI
          );
          context.fill();
        }
      });
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    const finish = setTimeout(onComplete, 8000);
    return () => {
      clearTimeout(finish);
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      canvas.remove();
    };
  }

  function setupNewYear(terminal, motion) {
    const row = document.createElement('div');
    row.className = 'x26-new-year';
    const countdown = document.createElement('span');
    countdown.setAttribute('role', 'timer');
    countdown.setAttribute('aria-label', 'Silvester-Countdown, Berliner Zeit');
    const greeting = document.createElement('span');
    greeting.setAttribute('role', 'status');
    row.append(countdown, greeting);
    const footer = terminal.querySelector('.x26-footer');

    let timer;
    let stopFireworks;
    function showGreeting() {
      stopFireworks?.();
      stopFireworks = undefined;
      if (Date.now() < newYearEnd) greeting.textContent = 'Frohes neues Jahr 2027!';
    }

    function respectReducedMotion() {
      if (motion.matches && stopFireworks) showGreeting();
    }

    function remove() {
      clearTimeout(timer);
      stopFireworks?.();
      stopFireworks = undefined;
      row.remove();
      motion.removeEventListener('change', respectReducedMotion);
    }

    function update() {
      clearTimeout(timer);
      const now = Date.now();
      if (now < newYearStart) {
        timer = setTimeout(update, Math.min(newYearStart - now, 86400000));
        return;
      }
      if (now >= newYearEnd) {
        remove();
        return;
      }

      if (!row.isConnected) footer.before(row);
      if (now < newYearMidnight) {
        const remaining = newYearMidnight - now;
        const seconds = Math.ceil(remaining / 1000);
        const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
        countdown.textContent = 'Silvester-Countdown ' + parts.map((part) => String(part).padStart(2, '0')).join(':');
        countdown.hidden = false;
        timer = setTimeout(update, remaining % 1000 || 1000);
        return;
      }

      countdown.hidden = true;
      timer = setTimeout(remove, newYearEnd - now);
      if (stopFireworks || greeting.textContent || (document.hidden && !motion.matches)) return;

      let firstVisit = true;
      const key = 'runlevel-fireworks-2027';
      try {
        firstVisit = localStorage.getItem(key) !== 'seen';
        if (firstVisit) localStorage.setItem(key, 'seen');
      } catch {
        // Still show the greeting when browser storage is unavailable.
      }
      if (firstVisit && !motion.matches) stopFireworks = playFireworks(showGreeting);
      if (!stopFireworks) showGreeting();
    }

    motion.addEventListener('change', respectReducedMotion);
    return { update, remove };
  }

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

    const newYear = setupNewYear(terminal, motion);
    motion.addEventListener('change', reduceMotion);
    return {
      render() {
        render();
        newYear.update();
      },
      remove() {
        newYear.remove();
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
    const isChristmas = month === 11 || (month === 0 && now.getDate() <= 7);

    if (isChristmas) {
      decorations ??= showChristmas();
      decorations.render();
    } else if (decorations) {
      decorations.remove();
      decorations = undefined;
    }

    const nextChange = isChristmas
      ? new Date(month === 11 ? year + 1 : year, 0, 8)
      : new Date(year, 11, 1);
    timer = setTimeout(checkDate, Math.min(nextChange - now, 86400000));
  }

  document.addEventListener('visibilitychange', checkDate);
  window.addEventListener('pageshow', checkDate);
  checkDate();
})();
