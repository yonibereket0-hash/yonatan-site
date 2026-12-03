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
const inquiryForm = document.querySelector('#contact-form');
const inquiryConfirmation = document.querySelector('#inquiry-confirmation');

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
if (route && main) {
  const inquiryRoute = routeKey === '/start-a-project';
  const routeActionLabel = inquiryRoute ? 'Discuss the project' : 'Discuss a project';
  const routeActionHref = inquiryRoute ? '#contact-form' : '/start-a-project';
  document.title = `${route[0]} — Yonatan`;
  main.innerHTML = `<section class="detail-hero section-pad"><p class="detail-kicker">${route[0]}</p><h1>${route[1]}</h1><p>${route[2]}</p><a class="button button-blue" href="${routeActionHref}">${routeActionLabel}</a></section><section class="detail-body section-pad"><div class="detail-list">${route[3].map((item, index) => `<article class="detail-row" id="detail-${index + 1}"><span>${String(index + 1).padStart(2, '0')}</span><div><h2>${item[0]}</h2><p>${item[1]}</p></div></article>`).join('')}</div><aside class="page-toc"><strong>On this page</strong>${route[3].map((item, index) => `<a href="#detail-${index + 1}">${item[0]}</a>`).join('')}</aside></section>`;
}

if (routeKey === '/start-a-project' && main && inquiryForm) {
  const hero = main.querySelector('.detail-hero');
  hero.insertAdjacentHTML('afterend', '<section class="route-inquiry section-pad" aria-labelledby="inquiry-title"><div class="route-inquiry-intro"><h2 id="inquiry-title">Tell me about your project.</h2><p>A sentence or two is enough to start. I’ll follow up by email.</p></div></section>');
  hero.nextElementSibling.append(inquiryForm);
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
  idea: { title: 'Turn the idea into a clear first milestone.', copy: 'We can shape the problem, define the essential workflow, and decide what is worth building first.', example: 'plan' },
  broken: { title: 'Find the stuck point and make it work again.', copy: 'We can review the existing flow or code, isolate the problem, and agree the smallest useful fix.', example: 'debug' },
  next: { title: 'Move a working product into its next version.', copy: 'We can prioritize the next release, connect the needed pieces, and ship a milestone the team can review.', example: 'improve' }
};
const startingPointAnswer = document.querySelector('#starting-point-answer');
document.querySelectorAll('.starting-point-option').forEach((option) => option.addEventListener('click', () => {
  const data = startingPointData[option.dataset.startingPoint];
  document.querySelectorAll('.starting-point-option').forEach((item) => { item.classList.remove('is-active'); item.setAttribute('aria-selected', 'false'); });
  option.classList.add('is-active'); option.setAttribute('aria-selected', 'true');
  if (startingPointAnswer) startingPointAnswer.innerHTML = `<h3>${data.title}</h3><p>${data.copy}</p><a class="quiet-link" href="/start-a-project?help=${data.example}">Start with the context</a>`;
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

const closingMark = document.querySelector('.closing-mark');
const closingName = closingMark?.querySelector('.closing-mark-name');
if (closingName && routeKey !== '/inquiry-sent') {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let closingFrame = 0;
  const setClosingProgress = (progress) => {
    closingMark.style.setProperty('--closing-progress', progress.toFixed(3));
    closingMark.style.setProperty('--closing-name-opacity', (0.28 + progress * 0.72).toFixed(3));
    closingMark.style.setProperty('--closing-name-shift', ((1 - progress) * 1.2).toFixed(3) + 'em');
    closingMark.style.setProperty('--closing-glow-opacity', (0.18 + progress * 0.82).toFixed(3));
    closingMark.style.setProperty('--closing-fill-opacity', (progress * 0.72).toFixed(3));
    closingMark.style.setProperty('--closing-glow-shift', ((1 - progress) * 58).toFixed(1) + 'px');
    closingMark.style.setProperty('--closing-glow-scale', (0.68 + progress * 0.32).toFixed(3));
    closingMark.style.setProperty('--closing-ring-opacity', (0.18 + progress * 0.82).toFixed(3));
    closingMark.style.setProperty('--closing-ring-shift', ((1 - progress) * 46).toFixed(1) + 'px');
    closingMark.style.setProperty('--closing-ring-scale', (0.76 + progress * 0.24).toFixed(3));
  };
  const updateClosingMark = () => {
    closingFrame = 0;
    const section = closingMark.getBoundingClientRect();
    if (section.height === 0) return;

    if (reducedMotion.matches) {
      setClosingProgress(1);
      return;
    }

    // offsetTop measures the wordmark before its scroll transform.
    const wordmarkTop = section.top + closingName.offsetTop;
    const revealDistance = section.bottom - wordmarkTop;
    const progress = Math.max(0, Math.min(1, (window.innerHeight - wordmarkTop) / revealDistance));
    setClosingProgress(progress);
  };
  const queueClosingMark = () => {
    if (!closingFrame) closingFrame = requestAnimationFrame(updateClosingMark);
  };
  window.addEventListener('scroll', queueClosingMark, { passive: true });
  window.addEventListener('resize', queueClosingMark);
  window.addEventListener('load', queueClosingMark, { once: true });
  reducedMotion.addEventListener?.('change', queueClosingMark);
  updateClosingMark();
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
    submit.textContent = show ? 'Verify and send inquiry' : 'Send';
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
        note.textContent = 'Your email was verified. Choose Verify and send inquiry to retry sending.';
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
