const routePages = {
  '/product-development': ['Product development', 'Your next milestone, scoped before it is built.', 'Start from an idea, prototype or existing product and make the engineering decisions visible before the build starts.', [['The production slice', 'Start with one end-to-end workflow users can actually use. Agree what belongs in the release and what waits for later.'], ['Engineering around the product', 'Review code, dependencies, integrations and release responsibilities before estimating.'], ['Progress you can evaluate', 'Review working demonstrations against a written milestone plan.'], ['A considered handover', 'Set out ownership, deployment access, documentation and support before implementation begins.']]],
  '/product-scoping': ['Product scoping', 'Know what to build before you commit to the build.', 'A focused engagement for a consequential product decision. Leave with a plan you can discuss with your team or budget owner.', [['Start with the milestone', 'Establish the users, objective and constraints, then separate essential functionality from the later backlog.'], ['A concrete planning package', 'Leave with priorities, architecture direction, dependencies, risks and an implementation estimate.'], ['A useful decision, even if you pause', 'The conclusion may be to build smaller, change an assumption, use an existing tool or wait.'], ['Bring what you already have', 'A short brief, prototype or repository overview is enough to begin.']]],
  '/process': ['How we work', 'Make the next decision easier at every stage.', 'Scope, progress and responsibility stay visible from the first brief through handover.', [['Discuss the milestone', 'Tell us where the product is now, what needs to change and who will use it.'], ['Scope and propose', 'Define deliverables, exclusions, dependencies, estimate and acceptance criteria.'], ['Agree the terms', 'Confirm scope, payment, ownership, licenses, review process and support responsibilities.'], ['Review working software', 'Build toward a defined milestone with demonstrations and written decisions.'], ['Accept and hand over', 'Complete acceptance evidence, documentation, deployment and access handover.'], ['Plan what follows', 'Discuss support needs and the next release after the current milestone.']]],
  '/about': ['About Yonatan', 'An engineer you can talk to from scope to handover.', 'A focused product and engineering practice for teams that need a clear next move.', [['Work directly together', 'The person making the technical decisions is the person you speak to.'], ['Experience beyond a screen', 'Bring web, mobile, backend, integrations and deployment into one considered system.'], ['Working principles', 'Agree the scope, raise risks early, write down decisions and leave a system others can understand.'], ['Based where you are', 'Collaboration hours and meeting cadence are agreed around the project.']]],
  '/work': ['Selected work', 'A directory of products, experiments and engineering contributions.', 'Each entry explains the problem, the ownership and the part Yonatan contributed.', [['Client products', 'Add verified case studies, live links and the specific engineering contribution here.'], ['Internal tools', 'Show the systems that make delivery, planning and handover easier.'], ['Experiments', 'Publish small technical explorations when they are useful and finished.']]],
  '/start-a-project': ['Discuss the project', 'Tell me what needs to happen next.', 'Where is your product now, and what milestone are you working toward? A short description is enough to begin.', [['Review the brief', 'I review fit, dependencies and the decision you need to make.'], ['Ask focused questions', 'I reply with the next useful step where more context is needed.'], ['Agree a clear engagement', 'If there is a fit, we define the scope, timing and next steps separately.']]]
};

const routeKey = window.location.pathname.replace(/\/$/, '') || '/';
const route = routePages[routeKey];
const main = document.querySelector('#main-content');
if (route && main) {
  const inquiryRoute = routeKey === '/start-a-project';
  const routeActionLabel = inquiryRoute ? 'Discuss the project' : 'Discuss a project';
  const routeActionHref = inquiryRoute ? '#contact-form' : '/start-a-project';
  document.title = `${route[0]} — Yonatan`;
  main.innerHTML = `<section class="detail-hero section-pad"><p class="detail-kicker">${route[0]}</p><h1>${route[1]}</h1><p>${route[2]}</p><a class="button button-blue" href="${routeActionHref}">${routeActionLabel}</a></section><section class="detail-body section-pad"><div class="detail-list">${route[3].map((item, index) => `<article class="detail-row" id="detail-${index + 1}"><span>${String(index + 1).padStart(2, '0')}</span><div><h2>${item[0]}</h2><p>${item[1]}</p></div></article>`).join('')}</div><aside class="page-toc"><strong>On this page</strong>${route[3].map((item, index) => `<a href="#detail-${index + 1}">${item[0]}</a>`).join('')}</aside></section>`;
}

if (routeKey === '/start-a-project' && main) {
  const hero = main.querySelector('.detail-hero');
  hero?.insertAdjacentHTML('afterend', '<section class="route-inquiry section-pad" aria-labelledby="inquiry-title"><div class="route-inquiry-intro"><p class="detail-kicker">Discuss the project</p><h2 id="inquiry-title">Leave the context. I’ll follow up with the next useful step.</h2><p>Your name, work email, and a few lines about the milestone are enough to begin.</p></div><form class="contact-form detail-form" id="contact-form" data-endpoint=""><label for="route-name">Your name<input id="route-name" name="name" autocomplete="name" required /></label><label for="route-email">Work email<input id="route-email" name="email" type="email" autocomplete="email" required /></label><label class="full-width" for="route-milestone">What is the next milestone or problem?<textarea id="route-milestone" name="milestone" rows="6" required></textarea></label><button class="button button-dark submit-button" type="submit">Discuss the project</button><p class="form-note" id="form-note" aria-live="polite">I’ll review the context and follow up with the next useful step.</p></form></section>');
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const roverBot = document.querySelector('#rover-bot');
let roverFrame = 0;
let roverWalkTimer = 0;
let roverDrag = null;
const placeRover = () => {
  roverFrame = 0;
  if (!roverBot || roverDrag) return;
  const inset = Math.min(18, Math.max(7, window.innerWidth * 0.018));
  const width = roverBot.offsetWidth || 42;
  const height = roverBot.offsetHeight || 60;
  const usableWidth = Math.max(0, window.innerWidth - width - inset * 2);
  const usableHeight = Math.max(0, window.innerHeight - height - inset * 2);
  const scrollRange = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const progress = Math.max(0, Math.min(1, window.scrollY / scrollRange));
  let x = inset;
  let y = inset + usableHeight;
  let flip = 1;
  let rotation = 0;

  if (progress < 0.24) {
    y = inset + usableHeight * (1 - progress / 0.24);
    rotation = -8;
  } else if (progress < 0.5) {
    x = inset + usableWidth * ((progress - 0.24) / 0.26);
    y = inset;
  } else if (progress < 0.76) {
    x = inset + usableWidth;
    y = inset + usableHeight * ((progress - 0.5) / 0.26);
    flip = -1;
    rotation = 8;
  } else {
    x = inset + usableWidth * (1 - (progress - 0.76) / 0.24);
    y = inset + usableHeight;
    flip = -1;
  }

  roverBot.style.setProperty('--rover-x', `${x.toFixed(1)}px`);
  roverBot.style.setProperty('--rover-y', `${y.toFixed(1)}px`);
  roverBot.style.setProperty('--rover-flip', String(flip));
  roverBot.style.setProperty('--rover-rotation', `${rotation}deg`);
};
const wakeRover = () => {
  if (!roverBot || roverDrag) return;
  roverBot.classList.add('is-walking');
  window.clearTimeout(roverWalkTimer);
  roverWalkTimer = window.setTimeout(() => roverBot.classList.remove('is-walking'), 260);
};
if (roverBot) {
  roverBot.addEventListener('pointerdown', (event) => {
    roverDrag = { pointerId: event.pointerId };
    roverBot.classList.add('is-dragging');
    roverBot.classList.remove('is-walking');
    roverBot.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  roverBot.addEventListener('pointermove', (event) => {
    if (!roverDrag || roverDrag.pointerId !== event.pointerId) return;
    const width = roverBot.offsetWidth || 42;
    const height = roverBot.offsetHeight || 60;
    const x = Math.max(4, Math.min(window.innerWidth - width - 4, event.clientX - width / 2));
    const y = Math.max(4, Math.min(window.innerHeight - height - 4, event.clientY - height / 2));
    roverBot.style.setProperty('--rover-x', `${x.toFixed(1)}px`);
    roverBot.style.setProperty('--rover-y', `${y.toFixed(1)}px`);
    roverBot.style.setProperty('--rover-rotation', '0deg');
  });
  const releaseRover = (event) => {
    if (!roverDrag || roverDrag.pointerId !== event.pointerId) return;
    roverDrag = null;
    roverBot.classList.remove('is-dragging');
    if (roverBot.hasPointerCapture(event.pointerId)) roverBot.releasePointerCapture(event.pointerId);
    placeRover();
  };
  roverBot.addEventListener('pointerup', releaseRover);
  roverBot.addEventListener('pointercancel', releaseRover);
  window.addEventListener('scroll', () => {
    wakeRover();
    if (!roverFrame) roverFrame = window.requestAnimationFrame(placeRover);
  }, { passive: true });
  window.addEventListener('resize', () => {
    if (!roverFrame) roverFrame = window.requestAnimationFrame(placeRover);
  });
  placeRover();
}

const startingPointData = {
  idea: { title: 'Turn the idea into a clear first milestone.', copy: 'We can shape the problem, define the essential workflow, and decide what is worth building first.', stage: 'early-direction', focus: 'I have an idea and want to define the clearest first milestone.' },
  broken: { title: 'Find the stuck point and make it work again.', copy: 'We can review the existing flow or code, isolate the problem, and agree the smallest useful fix.', stage: 'existing-product', focus: 'Something is broken. I want help finding the cause and deciding the smallest useful fix.' },
  next: { title: 'Move a working product into its next version.', copy: 'We can prioritize the next release, connect the needed pieces, and ship a milestone the team can review.', stage: 'existing-product', focus: 'We need the next version of a working product and want to define the next milestone.' }
};
const startingPointAnswer = document.querySelector('#starting-point-answer');
document.querySelectorAll('.starting-point-option').forEach((option) => option.addEventListener('click', () => {
  const data = startingPointData[option.dataset.startingPoint];
  document.querySelectorAll('.starting-point-option').forEach((item) => { item.classList.remove('is-active'); item.setAttribute('aria-selected', 'false'); });
  option.classList.add('is-active'); option.setAttribute('aria-selected', 'true');
  if (startingPointAnswer) startingPointAnswer.innerHTML = `<h3>${data.title}</h3><p>${data.copy}</p><a class="quiet-link" href="/start-a-project">Start with the context</a>`;
  const stage = document.querySelector('#inq-stage');
  const focus = document.querySelector('#inq-focus');
  if (stage) stage.value = data.stage;
  if (focus) focus.value = data.focus;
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

const closingMark = document.querySelector('.closing-mark');
if (closingMark && 'IntersectionObserver' in window) {
  const markObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      closingMark.classList.add('is-visible');
      markObserver.disconnect();
    }
  }, { threshold: 0.22 });
  markObserver.observe(closingMark);
} else {
  closingMark?.classList.add('is-visible');
}

const form = document.querySelector('#contact-form');
const note = document.querySelector('#form-note');

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = form.querySelector('.submit-button');
  const endpoint = (form.dataset.endpoint || '').trim();
  const payload = Object.fromEntries(new FormData(form).entries());

  submit.disabled = true;
  submit.textContent = endpoint ? 'Sending…' : 'Ready for follow-up';

  if (!endpoint) {
    note.textContent = 'The form is ready for follow-up. Connect the contact endpoint before publishing so I can receive this message.';
    note.style.color = 'var(--ink)';
    submit.disabled = false;
    return;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error('Request failed');
    note.textContent = 'Thanks — I’ll follow up with the next useful step.';
    note.style.color = 'var(--ink)';
    form.reset();
    submit.textContent = 'Follow-up requested';
  } catch {
    note.textContent = 'The inquiry could not be sent. Please try again or use another contact route.';
    note.style.color = 'var(--ink)';
    submit.textContent = 'Try again';
  } finally {
    submit.disabled = false;
  }
});
