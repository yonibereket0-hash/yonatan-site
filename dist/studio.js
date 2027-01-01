const motion = matchMedia('(prefers-reduced-motion: reduce)');
function sculpture(stage) {
  if (motion.matches || navigator.deviceMemory <= 2 || !window.IntersectionObserver || !window.ResizeObserver)
    return;
  const fallback = () => {
    document.querySelector('.opening').classList.remove('interactive');
    stage.removeAttribute('tabindex');
    stage.removeAttribute('aria-label');
    document.querySelector('.opening canvas, .return canvas')?.remove();
  };
  let visible = false;
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) return;
    requestAnimationFrame(() =>
      requestAnimationFrame(async () => {
        if (!visible || motion.matches) return;
        observer.disconnect();
        try {
          await mount(stage, document.querySelector('.rotate'), motion, fallback);
        } catch {
          fallback();
        }
      })
    );
  });
  observer.observe(stage);
}
export function init() {
  const stage = document.querySelector('.model');
  if (stage) sculpture(stage);
  document.querySelectorAll('.offers details').forEach((item, i) =>
    item.addEventListener('toggle', () => {
      if (item.open) document.querySelector('.demo').dataset.view = i;
    })
  );
  for (const section of document.querySelectorAll('.featured-work')) {
    if (!stage || !window.IntersectionObserver) {
      setupPreview(section);
      continue;
    }
    const preview = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        preview.disconnect();
        setupPreview(section);
      },
      { rootMargin: '0px 0px 120px' }
    );
    preview.observe(section.querySelector('.featured-work-figure'));
  }
}
function setupPreview(section) {
  const $ = (selector) => section.querySelector(selector);
  const caption = $('figcaption');
  const gallery = $('.roundwork-stage');
  if (gallery) {
    const tabs = $('.views');
    const views = [
      ['home', caption.textContent],
      ['log', 'Log each exercise and tick off the rounds you did.'],
      ['coach', 'Plan a class and check in fighters as they arrive.'],
      ['stats', 'See what you trained each month and compare it with the last one.'],
    ];
    tabs.hidden = false;
    tabs.querySelectorAll('button').forEach((button, i, buttons) => {
      button.onclick = () => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        gallery.classList.toggle('single', i !== 0);
        for (const phone of gallery.children) {
          phone.hidden = i === 0 ? phone.dataset.screen === 'coach' : phone.dataset.screen !== views[i][0];
        }
        caption.textContent = views[i][1];
      };
    });
    return;
  }
  const views = [
    caption.textContent,
    caption.dataset.detail,
    'Scroll across or down to explore the desktop layout.',
    'Scroll inside the phone preview to see the full page.',
  ];
  const shot = $('.shot');
  const membership = shot.querySelector('picture');
  const room = $('.showroom');
  const tabs = $('.views');
  tabs.hidden = false;
  tabs.querySelectorAll('button').forEach(
    (button, i, buttons) =>
      (button.onclick = () => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        room.hidden = i !== 0;
        shot.hidden = i === 0;
        caption.textContent = views[i];
        membership.hidden = i !== 1;
        shot.className = 'shot view' + (i - 1);
        shot.replaceChildren(membership);
        if (i > 1) {
          const source = $(i === 2 ? '.macbook-streamline picture' : '.iphone-streamline picture');
          shot.append(source.cloneNode(true));
          shot.tabIndex = 0;
        } else shot.removeAttribute('tabindex');
        shot.scrollTop = shot.scrollLeft = 0;
      })
  );

  const screens = room.querySelectorAll('.device-preview');
  const mk = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  };

  // Spotlight + tilt that follow the pointer
  if (!motion.matches) {
    room.addEventListener('pointermove', (e) => {
      if (motion.matches || e.pointerType === 'touch') return;
      const r = room.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height;
      room.classList.add('is-tracking');
      room.style.setProperty('--mx', x * 100 + '%');
      room.style.setProperty('--my', y * 100 + '%');
      room.style.setProperty('--glow', 1);
      room.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg');
      room.style.setProperty('--rx', ((0.5 - y) * 4).toFixed(2) + 'deg');
    });
    room.addEventListener('pointerleave', () => {
      room.classList.remove('is-tracking');
      room.style.setProperty('--glow', 0);
      room.style.setProperty('--rx', '0deg');
      room.style.setProperty('--ry', '0deg');
    });
  }

  // Guided tour: both screens drift down and back up until the visitor takes over
  const hint = mk('div', 'hotspot desk', '<i></i>Scroll the screens');
  const btn = mk(
    'button',
    'tour-btn',
    '<svg viewBox="0 0 10 10"><path d="M1 0l9 5-9 5z"/></svg><span>Play tour</span>'
  );
  btn.type = 'button';
  const bar = mk('div', 'progress', '<b></b>');
  room.append(hint, btn, bar);
  const label = btn.querySelector('span'),
    icon = btn.querySelector('svg');
  const PLAY = '<path d="M1 0l9 5-9 5z"/>',
    PAUSE = '<path d="M1 0h3v10H1zM6 0h3v10H6z"/>';
  let playing = false,
    raf = 0,
    t0 = 0,
    pausedAt = 0;
  const DUR = 14000;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const setP = (p) => {
    const k = p < 0.5 ? ease(p * 2) : ease(2 - p * 2);
    screens.forEach((s) => (s.scrollTop = k * (s.scrollHeight - s.clientHeight)));
    bar.style.setProperty('--p', p);
  };
  const frame = (now) => {
    if (!playing) return;
    if (!t0) t0 = now - pausedAt;
    setP(((now - t0) % DUR) / DUR);
    raf = requestAnimationFrame(frame);
  };
  const stop = (touched) => {
    if (playing) {
      pausedAt = performance.now() - t0;
    }
    playing = false;
    t0 = 0;
    cancelAnimationFrame(raf);
    label.textContent = pausedAt ? 'Resume tour' : 'Play tour';
    icon.innerHTML = PLAY;
    if (touched) room.classList.add('touched');
  };
  const start = () => {
    if (playing || motion.matches || room.hidden) return;
    playing = true;
    label.textContent = 'Pause tour';
    icon.innerHTML = PAUSE;
    room.classList.add('touched');
    raf = requestAnimationFrame(frame);
  };
  btn.onclick = () => (playing ? stop() : start());
  screens.forEach((s) => {
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((ev) =>
      s.addEventListener(
        ev,
        () => {
          if (playing) stop(true);
          else room.classList.add('touched');
          pausedAt = 0;
          label.textContent = 'Play tour';
        },
        { passive: true }
      )
    );
    s.addEventListener(
      'scroll',
      () => {
        if (!playing)
          bar.style.setProperty('--p', s.scrollTop / Math.max(1, s.scrollHeight - s.clientHeight) / 2);
      },
      { passive: true }
    );
  });
  // Auto-run once when the showroom first scrolls into view (skipped for reduced motion)
  if (!motion.matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting && en.intersectionRatio > 0.6 && !room.classList.contains('touched')) {
          io.disconnect();
          setTimeout(() => {
            if (!room.classList.contains('touched')) start();
          }, 900);
        }
      },
      { threshold: [0.6] }
    );
    io.observe(room);
  }
  const syncMotion = () => {
    btn.hidden = motion.matches;
    if (motion.matches) stop(true);
  };
  syncMotion();
  motion.addEventListener('change', syncMotion);
  tabs.addEventListener('click', () => {
    if (room.hidden) stop(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) stop();
  });

  const ink = document.createElement('i');
  ink.className = 'ink';
  tabs.append(ink);
  const move = () => {
    const on = tabs.querySelector('[aria-pressed=true]');
    if (!on) return;
    ink.style.setProperty('--x', on.offsetLeft + 'px');
    ink.style.setProperty('--w', on.offsetWidth + 'px');
  };
  // Measure after layout instead of forcing synchronous layout on the first paint.
  if (window.ResizeObserver) {
    const indicator = new ResizeObserver(move);
    tabs.querySelectorAll('button').forEach((button) => indicator.observe(button));
  } else {
    requestAnimationFrame(move);
    addEventListener('resize', move);
  }
  tabs.addEventListener('click', () => {
    requestAnimationFrame(move);
    const cap = $('.featured-work-figure figcaption');
    if (cap && !motion.matches) {
      cap.classList.add('swap');
      setTimeout(() => cap.classList.remove('swap'), 120);
    }
  });
}

async function mount(stage, control, reduced, fallback) {
  const canvas = document.createElement('canvas');
  let scene,
    worker,
    painting = false,
    side,
    ready = false,
    pending = false;
  function painted() {
    painting = false;
    if (signal.aborted) return;
    if (!ready) {
      ready = true;
      stage.append(canvas);
      stage.tabIndex = 0;
      stage.setAttribute('aria-label', 'Drag or use the arrow keys to rotate the sculpture.');
      stage.closest('.opening').classList.add('interactive');
      resize.observe(stage);
      observer.observe(stage);
      observer.observe(end);
    }
    if (pending) {
      pending = false;
      request();
    }
  }

  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'A rotating knot of polished metal ribbons with a copper center.');
  canvas.textContent = canvas.getAttribute('aria-label');
  const events = new AbortController();
  const { signal } = events;
  const resize = new ResizeObserver(() => {
    size();
    request();
  });
  let observer;
  function cleanup() {
    if (signal.aborted) return;
    events.abort();
    cancelAnimationFrame(frame);
    resize.disconnect();
    observer?.disconnect();
    canvas.remove();
    worker?.terminate();
    scene?.dispose();
    fallback();
  }
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    drag,
    frame,
    paused = false,
    visible = true,
    vx = 0,
    vy = 0,
    lastT = 0,
    moveT = 0;
  const end = document.querySelector('.return');
  let closing = false;
  function size() {
    side = Math.min(1400, Math.round(stage.clientWidth * Math.min(2, devicePixelRatio)));
  }
  function closingProgress() {
    const t = Math.max(0, Math.min(1, (end.getBoundingClientRect().top / innerHeight - 0.27) / 0.73));
    return t * t * (3 - 2 * t);
  }
  function draw(time = 0) {
    try {
      renderFrame(time);
    } catch {
      cleanup();
    }
  }
  function renderFrame(time) {
    frame = 0;
    if (signal.aborted) return;
    if (reduced.matches) {
      cleanup();
      return;
    }
    if (painting) {
      pending = true;
      return;
    }
    const live = !paused;
    const dt = Math.min(50, lastT ? time - lastT : 16);
    lastT = time;
    let spinning = false;
    if (live && !drag && (Math.abs(vx) > 0.00004 || Math.abs(vy) > 0.00004)) {
      tx += vx * dt;
      ty += vy * dt;
      const k = Math.pow(0.05, dt / 1000);
      vx *= k;
      vy *= k;
      spinning = true;
    }
    x += (tx - x) * (live ? 0.105 : 1);
    y += (ty - y) * (live ? 0.105 : 1);
    const scroll = !live
      ? 0
      : closing
        ? closingProgress()
        : Math.min(1, scrollY / stage.parentElement.clientHeight);
    const state = { side, x, y, time, live, scroll };
    if (worker) {
      painting = true;
      if (!ready) {
        const surface = canvas.transferControlToOffscreen();
        worker.postMessage({ ...state, canvas: surface }, [surface]);
      } else worker.postMessage(state);
    } else {
      scene.draw(state);
      painted();
    }
    if ((live || spinning) && visible) frame = requestAnimationFrame(draw);
    else lastT = 0;
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  stage.addEventListener(
    'pointerdown',
    (e) => {
      stage.setPointerCapture(e.pointerId);
      drag = [e.clientX, e.clientY, tx, ty];
      vx = vy = 0;
      moveT = e.timeStamp;
    },
    { signal }
  );
  stage.addEventListener(
    'pointermove',
    (e) => {
      if (drag) {
        const nx = drag[2] + (e.clientX - drag[0]) * 0.009,
          ny = drag[3] + (e.clientY - drag[1]) * 0.009,
          d = Math.max(1, e.timeStamp - moveT);
        vx = vx * 0.5 + ((nx - tx) / d) * 0.5;
        vy = vy * 0.5 + ((ny - ty) / d) * 0.5;
        moveT = e.timeStamp;
        tx = nx;
        ty = ny;
        request();
      }
    },
    { signal }
  );
  stage.addEventListener(
    'lostpointercapture',
    (e) => {
      drag = null;
      if (e.timeStamp - moveT > 90) vx = vy = 0;
      const m = 0.012;
      vx = Math.max(-m, Math.min(m, vx));
      vy = Math.max(-m, Math.min(m, vy));
      request();
    },
    { signal }
  );
  stage.addEventListener(
    'keydown',
    (e) => {
      if (e.key.startsWith('Arrow')) {
        e.preventDefault();
        tx += 0.22 * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft'));
        ty += 0.22 * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp'));
        request();
      }
    },
    { signal }
  );
  control.addEventListener(
    'click',
    () => {
      paused = !paused;
      control.setAttribute('aria-pressed', String(paused));
      control.querySelector('span').textContent = paused ? 'Resume' : 'Pause';
      control.setAttribute('aria-label', paused ? 'Resume sculpture rotation' : 'Pause sculpture rotation');
      request();
    },
    { signal }
  );

  control.setAttribute('aria-label', 'Pause sculpture rotation');
  control.setAttribute('aria-pressed', 'false');
  control.querySelector('span').textContent = 'Pause';
  canvas.addEventListener('webglcontextlost', cleanup, { signal });
  reduced.addEventListener('change', cleanup, { signal, once: true });

  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        closing = entry.target === end;
        entry.target.append(canvas);
        visible = true;
        request();
      } else if (entry.target.contains(canvas)) visible = false;
    }
  });

  try {
    if (canvas.transferControlToOffscreen && window.Worker) {
      worker = new Worker('/loop.js', { type: 'module' });
      worker.onerror = cleanup;
      worker.onmessage = (event) => (event.data === 'painted' ? painted() : cleanup());
    } else {
      const { createScene } = await import('/loop.js');
      if (signal.aborted) return;
      scene = await createScene(canvas);
      if (signal.aborted) {
        scene.dispose();
        return;
      }
    }
    size();
    draw();
  } catch {
    cleanup();
  }
}
