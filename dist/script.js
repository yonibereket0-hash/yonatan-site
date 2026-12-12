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

  function followLegacyLink() {
    if (['#capabilities', '#engagements', '#starting-point'].includes(location.hash)) location.replace('#services');
    if (location.hash === '#process' && mobileLayout.matches) location.replace('/process');
    if (location.hash === '#contact') location.replace('/start-a-project');
  }
  window.addEventListener('hashchange', followLegacyLink);
  followLegacyLink();
}

const menu = document.querySelector('.nav-toggle');
const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
mobileLayout.addEventListener('change', closeMenu);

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
      <h2>How do you sell access to a film?</h2>
      <p>A viewer needs to know what the filmmaker makes and what a membership buys. I put the price and duration beside the artwork so viewers can answer both questions before signing in.</p>
      <div class="case-layout">
        <div>
          <h2>Finding a film</h2>
          <p>I designed one search field for creators, videos and collections. A viewer who remembers a title can search for it directly. Someone who knows the filmmaker can narrow the results to creators.</p>
          <h2>From desktop to phone</h2>
          <p>On a phone, I put search above the example creator and stacked the membership details below the artwork. The price stays next to the action it belongs to.</p>
          <p>Payments in this development version use simulated funds.</p>
        </div>
        <figure tabindex="0" aria-label="Scroll the mobile homepage preview"><img src="/assets/streamline-home-mobile.jpg?v=2" alt="Mobile search filters and example creator page" width="621" height="3705" loading="lazy"></figure>
      </div>`;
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
let waveTimer;
roverBot.addEventListener('click', () => {
  clearTimeout(waveTimer);
  roverBot.classList.add('is-waving');
  waveTimer = setTimeout(() => roverBot.classList.remove('is-waving'), 640);
});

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
if (studioScene) {
  for (const preview of studioScene.querySelectorAll('.device-preview')) {
    preview.addEventListener('scroll', () => studioScene.classList.add('has-scrolled'), { once: true });
  }
  const states = Object.keys(studioState);
  studioScene.addEventListener('click', (event) => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.id === 'studio-preview-button') {
      updateStudio(states[(states.indexOf(studioScene.dataset.scene) + 1) % states.length]);
      return;
    }
    if (target.matches('.studio-control')) updateStudio(target.dataset.sceneState);
    else if (target.id === 'studio-phone-card') updateStudio('debug');
    else if (target.id === 'studio-phone-status') updateStudio('ship');
  });
}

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

const inquiryExamples = new Map([
  ['plan', 'I have a website or app idea and need help deciding what to build first.'],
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
