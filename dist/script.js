const routePages = {
  '/product-development': ['Product development', 'Build your next release.', 'We agree on one workflow your users need, then build it in milestones you can review before handover.', [['Define the release', 'We agree on what users should be able to do and what can wait for a later release.'], ['Build around what you have', 'I review the existing code and integrations so the new work fits your product.'], ['Review working software', 'You see the build at each milestone and can try the workflow before we ship.'], ['Take ownership', 'At handover, I share the agreed deliverables, deployment access and notes for maintaining the build.']]],
  '/product-scoping': ['Product scoping', 'Decide what to build first.', 'Start with an idea, prototype or existing product. Leave with a prioritized plan you can use to decide how to proceed.', [['Define the goal', 'We agree on who the product is for, what it needs to do and what constraints matter.'], ['Prioritize the first release', 'Identify the essential workflow and move later ideas into a backlog.'], ['Get a plan you can use', 'I document the priorities, technical direction, dependencies, risks and implementation estimate.'], ['Bring what you already have', 'A short brief, prototype or repository overview is enough to begin.']]],
  '/process': ['How I work', 'Make the next decision easier at every stage.', 'Scope, progress and responsibilities stay visible from the first brief through handover.', [['Discuss the milestone', 'Tell me where the product is now, what needs to change and who will use it.'], ['Scope and propose', 'I outline the deliverables, dependencies, estimate and how we’ll check the work.'], ['Agree the terms', 'We confirm scope, payment, ownership, review and support.'], ['Review working software', 'You try the build and give feedback as each milestone comes together.'], ['Hand over the build', 'I share the agreed documentation, deployment details and access.'], ['Plan what follows', 'We discuss support needs and the next release.']]],
  '/about': ['About Yonatan', 'An engineer you can talk to from scope to handover.', 'A focused product and engineering practice for teams that need a clear next move.', [['Work directly together', 'The person making the technical decisions is the person you speak to.'], ['Experience beyond a screen', 'Bring web, mobile, backend, integrations and deployment into one considered system.'], ['Working principles', 'Agree the scope, raise risks early, write down decisions and leave a system others can understand.'], ['Based where you are', 'Collaboration hours and meeting cadence are agreed around the project.']]],
};

const routeKey = window.location.pathname.replace(/\/$/, '') || '/';
const route = routePages[routeKey];
const main = document.querySelector('#main-content');
const inquiryForm = document.querySelector('#contact-form');
const inquiryConfirmation = document.querySelector('#inquiry-confirmation');
const mobileLayout = window.matchMedia('(max-width: 820px)');

if (routeKey === '/') {
  document.body.classList.add('home-page');
  const faqToggle = main.querySelector('.mobile-faq-toggle');
  faqToggle.addEventListener('click', () => {
    faqToggle.setAttribute('aria-expanded', String(faqToggle.getAttribute('aria-expanded') === 'false'));
  });

  const followMobileSectionLink = () => {
    if (!mobileLayout.matches) return;
    if (location.hash === '#process') location.replace('/process');
    if (location.hash === '#capabilities' || location.hash === '#engagements') {
      location.replace('#services');
    }
  };
  window.addEventListener('hashchange', followMobileSectionLink);
  mobileLayout.addEventListener('change', followMobileSectionLink);
  followMobileSectionLink();
}

function showInquiryConfirmation(email) {
  if (email) inquiryConfirmation.querySelector('#inquiry-reply-email').textContent = email;
  document.title = 'Request sent — Yonatan';
  document.body.classList.add('inquiry-complete');
  main.hidden = true;
  inquiryConfirmation.hidden = false;
  inquiryConfirmation.focus();
}

if (routeKey === '/inquiry-sent') {
  if (history.state?.inquirySent) showInquiryConfirmation();
  else window.location.replace('/start-a-project');
}
if (routeKey === '/work' && main) {
  const showcase = main.querySelector('#featured-work');
  if (showcase) {
    const originalTitle = showcase.querySelector('#featured-work-title');
    const title = document.createElement('h1');
    title.id = originalTitle.id;
    title.textContent = originalTitle.textContent;
    originalTitle.replaceWith(title);

    const action = showcase.querySelector('.featured-work-link');
    action.textContent = 'Discuss your project';
    action.href = '/start-a-project';
    const walkthrough = document.createElement('section');
    walkthrough.className = 'featured-work-walkthrough';
    walkthrough.innerHTML = `
      <h2>Keep the film and membership together</h2>
      <p>The wide coastal image gives the viewer a feel for the creator’s work. I placed the membership offer beside it so viewers can see what the creator makes and what joining includes on the same screen.</p>`;
    action.before(walkthrough);
    document.title = 'Streamline — Yonatan';
    main.replaceChildren(showcase);
  }
}
if (route && main) {
  document.title = `${route[0]} — Yonatan`;
  main.innerHTML = `<section class="detail-hero section-pad"><p class="detail-kicker">${route[0]}</p><h1>${route[1]}</h1><p>${route[2]}</p><a class="button button-blue" href="/start-a-project">Discuss a project</a></section><section class="detail-body section-pad"><div class="detail-list">${route[3].map((item, index) => `<article class="detail-row" id="detail-${index + 1}"><span>${String(index + 1).padStart(2, '0')}</span><div><h2>${item[0]}</h2><p>${item[1]}</p></div></article>`).join('')}</div><aside class="page-toc"><strong>On this page</strong>${route[3].map((item, index) => `<a href="#detail-${index + 1}">${item[0]}</a>`).join('')}</aside></section>`;
}

if (routeKey === '/start-a-project' && main && inquiryForm) {
  document.title = 'Discuss your project — Yonatan';
  main.innerHTML = `
    <section class="route-inquiry section-pad" aria-labelledby="inquiry-title">
      <div class="route-inquiry-intro">
        <h1 id="inquiry-title">Tell me what you want to build or fix.</h1>
        <ul class="direct-contact-links" aria-label="Contact Yonatan directly">
          <li><a href="mailto:yonibereket0@gmail.com">Email <span>yonibereket0@gmail.com</span></a></li>
          <li><a href="tel:+251900469206">Call <span>+251 900 469 206</span></a></li>
          <li><a href="https://wa.me/251900469206">Message me on WhatsApp</a></li>
        </ul>
        <p>If you prefer the form, a sentence or two is enough to get started.</p>
        <p class="response-note">I usually reply within one business day. I’ll let you know if I can help and suggest a next step.</p>
      </div>
    </section>`;
  main.querySelector('.route-inquiry').append(inquiryForm);
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const roverBot = document.querySelector('#rover-bot');
if (roverBot) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pointer = null;
  let suppressClick = false;
  let scrollFrame = 0;
  let travelTimer = 0;
  let walkTimer = 0;
  let waveTimer = 0;
  let dodges = 0;
  let catchUntil = 0;
  let pointerNear = false;
  const dodgeDelay = 140;
  const dodgeDuration = 260;

  function bounds() {
    const width = window.innerWidth - (roverBot.offsetWidth || 52);
    const height = window.innerHeight - (roverBot.offsetHeight || 74);
    const inset = Math.min(18, Math.max(7, window.innerWidth * 0.018));
    const left = Math.max(0, Math.min(inset, width / 2));
    const top = Math.max(0, Math.min(inset, height / 2));
    return { left, top, right: Math.max(left, width - left), bottom: Math.max(top, height - top) };
  }

  function moveTo(x, y, flip = 1, rotation = 0) {
    const { left, top, right, bottom } = bounds();
    roverBot.style.setProperty('--rover-x', Math.max(left, Math.min(right, x)) + 'px');
    roverBot.style.setProperty('--rover-y', Math.max(top, Math.min(bottom, y)) + 'px');
    roverBot.style.setProperty('--rover-flip', String(flip));
    roverBot.style.setProperty('--rover-rotation', rotation + 'deg');
  }

  function currentPosition() {
    const transform = new DOMMatrixReadOnly(getComputedStyle(roverBot).transform);
    return { x: transform.m41, y: transform.m42, flip: transform.a < 0 ? -1 : 1 };
  }

  function placeOnScrollRoute() {
    const { left, top, right, bottom } = bounds();
    const width = right - left;
    const height = bottom - top;
    const scrollRange = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.max(0, Math.min(1, window.scrollY / scrollRange));

    if (progress < 0.24) moveTo(left, bottom - height * progress / 0.24, 1, -8);
    else if (progress < 0.5) moveTo(left + width * (progress - 0.24) / 0.26, top);
    else if (progress < 0.76) moveTo(right, top + height * (progress - 0.5) / 0.26, -1, 8);
    else moveTo(right - width * (progress - 0.76) / 0.24, bottom, -1);
  }

  function stopTravel() {
    window.clearTimeout(travelTimer);
    window.clearTimeout(walkTimer);
    travelTimer = 0;
    roverBot.classList.remove('is-roaming', 'is-walking', 'is-dodging', 'is-startled');
  }

  function chooseDestination(drop, origin) {
    const { left, top, right, bottom } = bounds();
    const width = right - left;
    const height = bottom - top;
    const perimeter = 2 * (width + height);
    const minimum = Math.min(120, Math.hypot(width, height) / 4);
    const offset = Math.random() * perimeter;
    let best = drop;
    let bestDistance = 0;

    for (let index = 0; index < 16; index += 1) {
      const step = (offset + index * perimeter / 16) % perimeter;
      let spot;
      if (step < width) spot = { x: left + step, y: top };
      else if (step < width + height) spot = { x: right, y: top + step - width };
      else if (step < 2 * width + height) spot = { x: right - (step - width - height), y: bottom };
      else if (perimeter > 0) spot = { x: left, y: bottom - (step - 2 * width - height) };
      else return drop;

      const distance = Math.min(Math.hypot(spot.x - drop.x, spot.y - drop.y), Math.hypot(spot.x - origin.x, spot.y - origin.y));
      if (distance >= minimum) return spot;
      if (distance > bestDistance) {
        best = spot;
        bestDistance = distance;
      }
    }
    return best;
  }

  function walkAfterDrop(origin) {
    if (reducedMotion.matches) return;
    travelTimer = window.setTimeout(() => {
      const drop = currentPosition();
      const destination = chooseDestination(drop, origin);
      const distance = Math.hypot(destination.x - drop.x, destination.y - drop.y);
      const duration = Math.max(1300, Math.min(4200, distance * 5));
      roverBot.style.setProperty('--rover-travel-time', duration + 'ms');
      roverBot.classList.add('is-roaming', 'is-walking');
      moveTo(destination.x, destination.y, destination.x < drop.x ? -1 : 1);
      travelTimer = window.setTimeout(stopTravel, duration);
    }, 400);
  }

  function holdCurrentPosition() {
    const position = currentPosition();
    stopTravel();
    roverBot.classList.add('is-positioning');
    moveTo(position.x, position.y, position.flip);
    // Commit the current position before re-enabling transitions.
    getComputedStyle(roverBot).transform;
    roverBot.classList.remove('is-positioning');
    return position;
  }

  function dodgeDestination(origin, x, y) {
    const { left, top, right, bottom } = bounds();
    const centerX = origin.x + roverBot.offsetWidth / 2;
    const centerY = origin.y + roverBot.offsetHeight / 2;
    const away = Math.atan2(centerY - y, centerX - x);
    let best = origin;
    let bestScore = -Infinity;

    for (let index = 0; index < 8; index += 1) {
      const angle = away + index * Math.PI / 4;
      const spotX = Math.max(left, Math.min(right, origin.x + 90 * Math.cos(angle)));
      const spotY = Math.max(top, Math.min(bottom, origin.y + 90 * Math.sin(angle)));
      if (Math.hypot(spotX - origin.x, spotY - origin.y) < 12) continue;
      const separation = Math.hypot(centerX + spotX - origin.x - x, centerY + spotY - origin.y - y);
      if (separation > bestScore) {
        best = { x: spotX, y: spotY };
        bestScore = separation;
      }
    }
    return best;
  }

  function tryDodge(event) {
    if (reducedMotion.matches || pointer || travelTimer || performance.now() < catchUntil) return false;
    const origin = currentPosition();
    const destination = dodgeDestination(origin, event.clientX, event.clientY);
    if (Math.hypot(destination.x - origin.x, destination.y - origin.y) < 12) return false;

    holdCurrentPosition();
    dodges += 1;
    if (dodges === 2) {
      dodges = 0;
      catchUntil = performance.now() + dodgeDelay + dodgeDuration + 2000;
    }
    roverBot.classList.add('is-startled');
    travelTimer = window.setTimeout(() => {
      roverBot.classList.add('is-dodging', 'is-walking');
      moveTo(destination.x, destination.y, destination.x < origin.x ? -1 : 1);
      travelTimer = window.setTimeout(stopTravel, dodgeDuration);
    }, dodgeDelay);
    return true;
  }

  window.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || !event.isPrimary || event.buttons || event.pointerType === 'touch' || !roverBot.offsetWidth) return;
    const rect = roverBot.getBoundingClientRect();
    const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right);
    const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom);
    const near = Math.hypot(dx, dy) <= 50;
    const entered = near && !pointerNear;
    pointerNear = near;
    if (entered && !roverBot.matches(':focus-visible')) tryDodge(event);
  }, { passive: true });

  roverBot.addEventListener('pointerdown', (event) => {
    if (pointer || !event.isPrimary || event.button !== 0) return;
    if (roverBot.classList.contains('is-startled') || tryDodge(event)) {
      suppressClick = true;
      event.preventDefault();
      return;
    }
    if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    const origin = holdCurrentPosition();
    dodges = 0;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, origin, moved: false };
    suppressClick = false;
    roverBot.classList.add('is-held');
    roverBot.setPointerCapture(event.pointerId);
  });

  function dragRover(event) {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.moved && Math.hypot(dx, dy) < 6) return;
    pointer.moved = true;
    roverBot.classList.add('is-dragging');
    moveTo(pointer.origin.x + dx, pointer.origin.y + dy, pointer.origin.flip);
  }

  roverBot.addEventListener('pointermove', dragRover);

  function releaseRover(event) {
    if (pointer?.id !== event.pointerId) return;
    if (event.type === 'pointerup') dragRover(event);
    const { moved, origin } = pointer;
    pointer = null;
    roverBot.classList.remove('is-held', 'is-dragging');
    suppressClick = moved || event.type !== 'pointerup';
    if (roverBot.hasPointerCapture(event.pointerId)) roverBot.releasePointerCapture(event.pointerId);
    if (moved && event.type === 'pointerup') walkAfterDrop(origin);
  }

  roverBot.addEventListener('pointerup', releaseRover);
  roverBot.addEventListener('pointercancel', releaseRover);
  roverBot.addEventListener('lostpointercapture', releaseRover);
  roverBot.addEventListener('click', (event) => {
    if (event.detail !== 0 && suppressClick) return;
    window.clearTimeout(waveTimer);
    roverBot.classList.remove('is-waving');
    void roverBot.offsetWidth;
    roverBot.classList.add('is-waving');
    waveTimer = window.setTimeout(() => roverBot.classList.remove('is-waving'), 640);
  });

  window.addEventListener('scroll', () => {
    if (pointer || travelTimer || scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      if (pointer || travelTimer) return;
      placeOnScrollRoute();
      if (reducedMotion.matches) return;
      roverBot.classList.add('is-walking');
      window.clearTimeout(walkTimer);
      walkTimer = window.setTimeout(() => roverBot.classList.remove('is-walking'), 260);
    });
  }, { passive: true });

  window.addEventListener('resize', holdCurrentPosition);
  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches) return;
    if (travelTimer) holdCurrentPosition();
    dodges = 0;
    catchUntil = 0;
    pointerNear = false;
  });

  roverBot.classList.add('is-positioning');
  placeOnScrollRoute();
  getComputedStyle(roverBot).transform;
  roverBot.classList.remove('is-positioning');
}

const startingPointData = {
  idea: { title: 'Turn the idea into a clear first milestone.', copy: 'We can shape the problem, define the essential workflow, and decide what is worth building first.', example: 'plan' },
  broken: { title: 'Find the stuck point and make it work again.', copy: 'We can review the existing flow or code, isolate the problem, and agree the smallest useful fix.', example: 'debug' },
  next: { title: 'Move a working product into its next version.', copy: 'We can prioritize the next release, connect the needed pieces, and ship a milestone the team can review.', example: 'improve' }
};
const startingPointAnswer = document.querySelector('#starting-point-answer');
document.querySelectorAll('.starting-point-option').forEach((option) => option.addEventListener('click', () => {
  const data = startingPointData[option.dataset.startingPoint];
  document.querySelectorAll('.starting-point-option').forEach((item) => { item.classList.remove('is-active'); item.setAttribute('aria-selected', 'false'); });
  option.classList.add('is-active'); option.setAttribute('aria-selected', 'true');
  if (startingPointAnswer) {
    startingPointAnswer.querySelector('h3').textContent = data.title;
    startingPointAnswer.querySelector('p').textContent = data.copy;
    startingPointAnswer.querySelector('.quiet-link').href = `/start-a-project?help=${data.example}`;
    startingPointAnswer.querySelector('.first-release-sample').hidden = option.dataset.startingPoint !== 'idea';
  }
  applyInquiryExample(data.example);
}));

const studioScene = document.querySelector('#studio-scene');
const studioState = {
  build: { status: 'BUILD / MILESTONE 01', file: 'clarity.tsx', progress: '68%', label: 'NEXT STEP', title: 'Make it obvious.', button: 'Review', terminal: 'npm run build', terminalState: 'running', phoneKicker: 'CURRENT SIGNAL', phoneTitle: 'Clarity is close.', phoneNumber: '01', phoneCaption: 'Milestone in motion' },
  debug: { status: 'DEBUG / TRACE 04', file: 'flow.guard.ts', progress: '41%', label: 'STUCK POINT', title: 'Find the break.', button: 'Inspect', terminal: 'npm run test -- --watch', terminalState: '1 issue', phoneKicker: 'ACTIVE TRACE', phoneTitle: 'Follow the signal.', phoneNumber: '04', phoneCaption: 'One fix in focus' },
  ship: { status: 'SHIP / RELEASE 02', file: 'release.check', progress: '100%', label: 'READY TO SHIP', title: 'Make it real.', button: 'Deploy', terminal: 'npm run release', terminalState: 'passed', phoneKicker: 'RELEASE STATUS', phoneTitle: 'Ready for people.', phoneNumber: '02', phoneCaption: 'Handover prepared' }
};
const studioFieldMap = { status: 'studio-status-text', file: 'studio-file', progress: 'studio-progress', label: 'studio-preview-label', title: 'studio-preview-title', button: 'studio-preview-button', terminal: 'studio-terminal', terminalState: 'studio-terminal-state', phoneKicker: 'studio-phone-kicker', phoneTitle: 'studio-phone-title', phoneNumber: 'studio-phone-number', phoneCaption: 'studio-phone-caption' };
const updateStudio = (sceneName) => {
  const data = studioState[sceneName];
  if (!data) return;
  studioScene?.setAttribute('data-scene', sceneName);
  Object.entries(studioFieldMap).forEach(([key, id]) => {
    const element = document.querySelector(`#${id}`);
    if (element) element.textContent = data[key];
  });
  document.querySelectorAll('.studio-control').forEach((control) => {
    const active = control.dataset.sceneState === sceneName;
    control.classList.toggle('is-active', active);
    control.setAttribute('aria-selected', String(active));
  });
};
document.querySelectorAll('.studio-control').forEach((control) => control.addEventListener('click', () => {
  setStudioOpen(true);
  updateStudio(control.dataset.sceneState);
}));

const studioSceneNames = Object.keys(studioState);
const resetStudioTilt = () => {
  if (!studioScene) return;
  studioScene.style.setProperty('--mac-x', '0deg');
  studioScene.style.setProperty('--mac-y', '0deg');
  studioScene.style.setProperty('--phone-x', '0deg');
  studioScene.style.setProperty('--phone-y', '0deg');
};
const setStudioOpen = (open) => {
  if (!studioScene) return;
  studioScene.classList.toggle('is-visible', open);
  if (!open) resetStudioTilt();
};
const nextStudioState = () => {
  const current = studioScene?.dataset.scene || 'build';
  const index = studioSceneNames.indexOf(current);
  return studioSceneNames[(index + 1) % studioSceneNames.length];
};
if (studioScene) {
  let sceneInView = false;
  let hasScrolled = false;
  studioScene.addEventListener('pointerenter', () => {
    studioScene.classList.add('is-interacting');
    setStudioOpen(true);
  });
  studioScene.addEventListener('click', (event) => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.matches('.studio-control')) {
      setStudioOpen(true);
      updateStudio(target.dataset.sceneState);
    } else if (target.id === 'studio-preview-button') {
      updateStudio(nextStudioState());
    } else if (target.id === 'studio-phone-card') {
      updateStudio('debug');
    } else if (target.id === 'studio-phone-status') {
      updateStudio('ship');
    }
  });
  studioScene.addEventListener('pointermove', (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || event.pointerType === 'touch') return;
    const bounds = studioScene.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    studioScene.style.setProperty('--scene-x', `${(x * 2.5).toFixed(2)}deg`);
    studioScene.style.setProperty('--scene-y', `${(-y * 2.5).toFixed(2)}deg`);
    studioScene.style.setProperty('--mac-x', `${(x * 6).toFixed(2)}deg`);
    studioScene.style.setProperty('--mac-y', `${(-y * 4).toFixed(2)}deg`);
    studioScene.style.setProperty('--phone-x', `${(-x * 10).toFixed(2)}deg`);
    studioScene.style.setProperty('--phone-y', `${(y * 8).toFixed(2)}deg`);
  });
  studioScene.addEventListener('pointerleave', () => {
    studioScene.classList.remove('is-interacting');
    studioScene.style.setProperty('--scene-x', '0deg');
    studioScene.style.setProperty('--scene-y', '0deg');
    resetStudioTilt();
  });
  document.querySelector('#studio-preview-button')?.addEventListener('click', () => updateStudio(nextStudioState()));
  document.querySelector('#studio-phone-card')?.addEventListener('click', () => updateStudio('debug'));
  document.querySelector('#studio-phone-status')?.addEventListener('click', () => updateStudio('ship'));
  if ('IntersectionObserver' in window) {
    const sceneObserver = new IntersectionObserver(([entry]) => {
      sceneInView = entry.isIntersecting;
      if (!sceneInView) setStudioOpen(false);
      else if (hasScrolled) setStudioOpen(true);
    }, { threshold: 0.18 });
    sceneObserver.observe(studioScene);
  }
  window.addEventListener('scroll', () => {
    hasScrolled = window.scrollY > 20;
    if (!hasScrolled) setStudioOpen(false);
    else if (sceneInView) setStudioOpen(true);
  }, { passive: true });
}
let studioScrollFrame = 0;
const updateStudioScroll = () => {
  studioScrollFrame = 0;
  if (!studioScene) return;
  const bounds = studioScene.getBoundingClientRect();
  const progress = Math.max(-1, Math.min(1, (window.innerHeight * 0.5 - (bounds.top + bounds.height * 0.5)) / window.innerHeight));
  studioScene.style.setProperty('--scene-shift', `${(progress * 18).toFixed(1)}px`);
};
window.addEventListener('scroll', () => { if (!studioScrollFrame) studioScrollFrame = requestAnimationFrame(updateStudioScroll); }, { passive: true });
updateStudioScroll();

const revealItems = document.querySelectorAll('.reveal-on-scroll');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('is-visible', entry.isIntersecting);
    });
  }, { threshold: 0.2 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const closingTrack = document.querySelector('.closing-track');
const closingMark = closingTrack?.querySelector('.closing-mark');
if (closingMark && routeKey !== '/inquiry-sent') {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canAnimateClosing = () => !mobileLayout.matches && !reducedMotion.matches;
  let closingFrame = 0;

  const ramp = (value, start, end) => {
    const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return t * t * (3 - 2 * t);
  };

  const updateClosingMark = () => {
    closingFrame = 0;
    if (!canAnimateClosing()) return;
    const track = closingTrack.getBoundingClientRect();
    const travel = track.height - closingMark.offsetHeight;
    if (travel <= 0) return;

    const progress = -track.top / travel;
    const build = ramp(progress, -0.5, 0.42);
    const hit = ramp(progress, 0.42, 0.58);
    const settle = ramp(progress, 0.58, 0.88);
    closingMark.style.setProperty('--closing-bloom-opacity', (0.3 + 0.35 * build + 0.35 * hit - 0.19 * settle).toFixed(3));
    closingMark.style.setProperty('--closing-bloom-scale', (0.56 + 0.48 * build + 0.46 * hit - 0.16 * settle).toFixed(3));
    closingMark.style.setProperty('--closing-name-scale', (0.89 + 0.11 * build + 0.15 * hit - 0.15 * settle).toFixed(3));
  };
  const queueClosingMark = () => {
    if (canAnimateClosing() && !closingFrame) closingFrame = requestAnimationFrame(updateClosingMark);
  };
  const syncClosingMotion = () => {
    closingTrack.classList.toggle('has-closing-motion', canAnimateClosing());
    queueClosingMark();
  };
  window.addEventListener('scroll', queueClosingMark, { passive: true });
  window.addEventListener('resize', queueClosingMark);
  window.addEventListener('load', queueClosingMark, { once: true });
  reducedMotion.addEventListener('change', syncClosingMotion);
  mobileLayout.addEventListener('change', syncClosingMotion);
  syncClosingMotion();
}

const inquiryExamples = new Map([
  ['plan', 'I have an app idea and need help deciding what to build first.'],
  ['debug', 'My app has a bug and I need help finding and fixing it.'],
  ['improve', 'I have an app and want help making the next version better.']
]);
const inquiryMessage = document.querySelector('#inq-message');
let lastInquiryExample = '';

function applyInquiryExample(key) {
  const example = inquiryExamples.get(key);
  if (!inquiryMessage || !example) return false;
  if (inquiryMessage.value && inquiryMessage.value !== lastInquiryExample) return false;
  inquiryMessage.value = example;
  lastInquiryExample = example;
  return true;
}

if (inquiryForm?.isConnected && routeKey !== '/inquiry-sent') {
  const submit = inquiryForm.querySelector('.submit-button');
  const draftActionLabel = submit.textContent;
  const note = inquiryForm.querySelector('#form-note');
  const exampleHelp = inquiryForm.querySelector('#inq-message-help');
  const endpoint = inquiryForm.dataset.endpoint.trim();
  const draft = inquiryForm.querySelector('.inquiry-draft');
  const verification = inquiryForm.querySelector('.inquiry-verification');
  const codeField = inquiryForm.querySelector('#inq-code');
  const codeHelp = inquiryForm.querySelector('#inq-code-help');
  const codeActions = inquiryForm.querySelector('.inquiry-verification-actions');
  const resend = inquiryForm.querySelector('#inq-resend');
  const editEmail = inquiryForm.querySelector('#inq-edit-email');
  const emailField = inquiryForm.querySelector('#inq-email');
  let pendingInquiry;
  let resendAttempt;
  let resendTimer;
  let resendAt = 0;
  let busy = false;
  let verified = false;
  submit.disabled = !endpoint;
  inquiryForm.querySelector('.inquiry-delivery-note').hidden = !endpoint;
  if (!endpoint) note.textContent = 'Online inquiries are temporarily unavailable.';

  if (routeKey === '/start-a-project') {
    applyInquiryExample(new URLSearchParams(window.location.search).get('help'));
  }
  inquiryForm.querySelectorAll('[data-inquiry-example]').forEach((button) => {
    button.addEventListener('click', () => {
      const inserted = applyInquiryExample(button.dataset.inquiryExample);
      exampleHelp.textContent = inserted
        ? 'You can edit this example or add a detail about your app.'
        : 'I kept your message. You can continue editing it below.';
      inquiryMessage.focus();
      inquiryMessage.setSelectionRange(inquiryMessage.value.length, inquiryMessage.value.length);
    });
  });

  function updateControls() {
    const seconds = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000));
    clearTimeout(resendTimer);
    draft.disabled = busy || !verification.hidden;
    submit.disabled = !endpoint || busy || inquiryForm.hidden;
    editEmail.disabled = busy || verified;
    resend.disabled = busy || verified || seconds > 0;
    resend.textContent = seconds && !verified ? 'Resend code (' + seconds + 's)' : 'Resend code';
    if (!verification.hidden && seconds && !verified) resendTimer = setTimeout(updateControls, 1000);
  }

  function showVerification(show) {
    draft.hidden = draft.disabled = show;
    verification.hidden = verification.disabled = !show;
    codeActions.hidden = !show;
    codeField.value = '';
    codeField.removeAttribute('aria-invalid');
    submit.textContent = show ? 'Verify and send' : draftActionLabel;
    if (show) submit.removeAttribute('aria-describedby');
    else submit.setAttribute('aria-describedby', 'inquiry-verification-note');
    if (!show) {
      pendingInquiry = undefined;
      resendAttempt = undefined;
      resendAt = 0;
      verified = false;
    }
  }

  async function sendInquiryAction(action, fields = {}) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-Inquiry-Id': pendingInquiry.id },
      body: JSON.stringify({ action, ...fields }),
      signal: AbortSignal.timeout?.(25000)
    });
    const result = await response.json().catch(() => null);
    if (!result) return { ok: false, code: response.status === 429 ? 'limited' : 'unavailable' };
    return result;
  }

  async function runInquiryAction(action, fields) {
    busy = true;
    updateControls();
    const progress = {
      start: 'Sending your code…',
      resend: 'Sending a new code…',
      verify: 'Verifying and sending your inquiry…',
      cancel: 'Cancelling the code…'
    };
    note.textContent = progress[action];
    let focus;

    try {
      const result = await sendInquiryAction(action, fields);
      if (Number.isFinite(result.retryAfter) && result.retryAfter > 0) {
        resendAt = Date.now() + result.retryAfter * 1000;
      }
      if (result.ok) {
        if (action === 'start' || action === 'resend') {
          showVerification(true);
          resendAttempt = undefined;
          codeHelp.textContent = 'Enter the eight-digit code sent to ' + pendingInquiry.email + '.';
          note.textContent = action === 'resend' ? 'A new code was sent.' : '';
          focus = codeField;
        } else if (action === 'verify') {
          const verifiedEmail = pendingInquiry.email;
          showVerification(false);
          inquiryForm.reset();
          inquiryForm.hidden = true;
          note.textContent = '';
          history.replaceState({ inquirySent: true }, '', '/inquiry-sent');
          showInquiryConfirmation(verifiedEmail);
        } else {
          showVerification(false);
          note.textContent = '';
          focus = emailField;
        }
        return;
      }

      if (result.code === 'expired' || result.code === 'closed') {
        showVerification(false);
        note.textContent = 'This code is no longer active. Request a new code to send your inquiry.';
        focus = emailField;
      } else if (result.code === 'invalid_code' || result.code === 'locked') {
        codeField.setAttribute('aria-invalid', 'true');
        note.textContent = result.code === 'locked'
          ? 'Too many incorrect codes. Request a new code to continue.'
          : 'That code didn’t match. Check your email and try again.';
        focus = codeField;
      } else if (result.code === 'delivery_retry' || result.code === 'verified') {
        verified = true;
        note.textContent = 'Your email was verified. Choose Verify and send to retry sending.';
        focus = submit;
      } else if (result.code === 'limited') {
        const minutes = Math.ceil((result.retryAfter || 60) / 60);
        note.textContent = 'Too many code requests. Try again in ' + minutes + (minutes === 1 ? ' minute.' : ' minutes.');
      } else if (result.code === 'verification_limited') {
        note.textContent = 'Too many verification attempts. Wait a minute and try again.';
      } else if (result.code === 'busy') {
        note.textContent = 'Your last request is still processing. Try again in a moment.';
      } else if (result.code === 'code_delivery') {
        showVerification(true);
        resendAttempt = undefined;
        codeHelp.textContent = 'If a code arrived at ' + pendingInquiry.email + ', enter it here.';
        note.textContent = 'I couldn’t confirm the code was sent. You can request another code when Resend code becomes available.';
        focus = codeField;
      } else {
        note.textContent = 'I couldn’t complete that step. Your message is still here. Try again.';
      }
    } catch {
      note.textContent = 'I couldn’t complete that step. Your message is still here. Try again.';
    } finally {
      busy = false;
      updateControls();
      focus?.focus();
    }
  }

  codeField.addEventListener('input', () => codeField.removeAttribute('aria-invalid'));
  resend.addEventListener('click', () => {
    if (resend.disabled) return;
    resendAttempt ??= crypto.randomUUID();
    runInquiryAction('resend', { attemptId: resendAttempt });
  });
  editEmail.addEventListener('click', () => {
    if (!editEmail.disabled) runInquiryAction('cancel');
  });
  inquiryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    if (!verification.hidden) {
      runInquiryAction('verify', { code: codeField.value });
      return;
    }
    const fields = Object.fromEntries(new FormData(inquiryForm));
    for (const field of ['name', 'email', 'message']) {
      fields[field] = fields[field].trim();
      if (!fields[field]) {
        note.textContent = 'Please complete all three fields.';
        inquiryForm.elements.namedItem(field).focus();
        return;
      }
    }
    const body = JSON.stringify(fields);
    if (pendingInquiry?.body !== body) pendingInquiry = { body, id: crypto.randomUUID(), email: fields.email };
    runInquiryAction('start', fields);
  });
}
