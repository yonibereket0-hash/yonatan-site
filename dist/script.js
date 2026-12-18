const routePages = {
  '/product-development': ['Product development', 'Build your next release.', 'We agree on one workflow your users need, then build it in milestones you can review before handover.', [['Define the release', 'We agree on what users should be able to do and what can wait for a later release.'], ['Build around what you have', 'I review the existing code and integrations so the new work fits your product.'], ['Review working software', 'You see the build at each milestone and can try the workflow before we ship.'], ['Take ownership', 'At handover, I share the agreed deliverables, deployment access and notes for maintaining the build.']]],
  '/product-scoping': ['Product scoping', 'Decide what to build first.', 'Start with an idea, prototype or existing product. Leave with a prioritized plan you can use to decide how to proceed.', [['Define the goal', 'We agree on who the product is for, what it needs to do and what constraints matter.'], ['Prioritize the first release', 'Identify the essential workflow and move later ideas into a backlog.'], ['Get a plan you can use', 'I document the priorities, technical direction, dependencies, risks and implementation estimate.'], ['Bring what you already have', 'A short brief, prototype or repository overview is enough to begin.']]],
  '/process': ['How I work', 'Make the next decision easier at every stage.', 'Scope, progress and responsibilities stay visible from the first brief through handover.', [['Discuss the milestone', 'Tell me where the product is now, what needs to change and who will use it.'], ['Scope and propose', 'I outline the deliverables, dependencies, estimate and how we’ll check the work.'], ['Agree the terms', 'We confirm scope, payment, ownership, review and support.'], ['Review working software', 'You try the build and give feedback as each milestone comes together.'], ['Hand over the build', 'I share the agreed documentation, deployment details and access.'], ['Plan what follows', 'We discuss support needs and the next release.']]],
  '/about': ['About Yonatan', 'Hi, I’m Yonatan.', 'I’m a developer in Addis Ababa. I build websites and apps for founders and small teams, and you work with me directly from the first call to launch.', [['What I’m building now', 'Streamlane, a video platform where independent creators publish films and offer memberships. I’m building it on my own, from the database to the screens, and it’s open as a beta. <a href="https://streamlane-nine.vercel.app" target="_blank" rel="noopener">Try the live beta ↗</a>'], ['Why I build', '<span class="about-placeholder">[Placeholder: two or three sentences in your own words about why you build software and what you enjoy about it.]</span>'], ['How I work', 'The person making the technical decisions is the person you speak to. I agree the scope, raise risks early, write down decisions and leave you a system others can understand.'], ['Where I am', 'I’m based in Addis Ababa, where I’m also studying Computer Science. I work with people anywhere, and we agree on meeting times that suit us both.']], '<figure class="about-photo about-placeholder" aria-label="Photo placeholder">[Placeholder: your photo]</figure>'],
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
      <p>A viewer needs to know what the filmmaker makes and what a membership buys. I grouped the price and duration with the creator’s name so viewers can answer both questions before signing in.</p>
      <div class="case-layout">
        <div>
          <h2>Finding a film</h2>
          <p>I designed one search field for creators, videos and collections. A viewer who remembers a title can search for it directly. Someone who knows the filmmaker can narrow the results to creators.</p>
          <h2>From desktop to phone</h2>
          <p>On a phone, the creator artwork sits below the introduction. The membership details stack vertically so the price and duration stay together.</p>
          <p>Payments in this development version use simulated funds.</p>
        </div>
        <figure tabindex="0" aria-label="Scroll the mobile homepage preview"><img src="/assets/streamline-home-mobile.jpg?v=cinema1" alt="Mobile search filters and example creator page" width="621" height="3828" loading="lazy"></figure>
      </div>`;
    action.before(walkthrough);
    document.title = 'Streamlane — Yonatan';
    main.replaceChildren(showcase);
  }
}
if (route && main) {
  document.title = `${route[0]} — Yonatan`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', route[2]);
  main.innerHTML = `<section class="detail-hero section-pad"><p class="detail-kicker">${route[0]}</p><h1>${route[1]}</h1><p>${route[2]}</p>${route[4] || ''}<a class="button button-blue" href="/start-a-project">Discuss a project</a></section><section class="detail-body section-pad"><div class="detail-list">${route[3].map((item, index) => `<article class="detail-row" id="detail-${index + 1}"><span>${String(index + 1).padStart(2, '0')}</span><div><h2>${item[0]}</h2><p>${item[1]}</p></div></article>`).join('')}</div><aside class="page-toc"><strong>On this page</strong>${route[3].map((item, index) => `<a href="#detail-${index + 1}">${item[0]}</a>`).join('')}</aside></section>`;
}

if (routeKey === '/start-a-project' && main && inquiryForm) {
  document.title = 'Discuss your project — Yonatan';
  main.innerHTML = `
    <section class="route-inquiry section-pad" aria-labelledby="inquiry-title">
      <div class="route-inquiry-intro">
        <p class="inquiry-status"><i></i>Open to new projects · replies within one business day</p>
        <h1 id="inquiry-title">Tell me what you want to build or fix.</h1>
        <p class="inquiry-lede">A sentence or two is enough. I’ll let you know if I can help and suggest a next step.</p>
        <ul class="direct-contact-links" aria-label="Contact Yonatan directly">
          <li><a href="mailto:yonibereket0@gmail.com"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg><b>Email</b><span>yonibereket0@gmail.com</span><em aria-hidden="true">↗</em></a></li>
          <li><a href="tel:+251900469206"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg><b>Call</b><span>+251 900 469 206</span><em aria-hidden="true">↗</em></a></li>
          <li><a href="https://wa.me/251900469206"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-.8.8a4 4 0 0 1-1.8-1.8l.8-.8-1-2z"/></svg><b>WhatsApp</b><span>Message me directly</span><em aria-hidden="true">↗</em></a></li>
        </ul>
        <p class="inquiry-or"><span>or use the form</span></p>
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

// Inquiry composer: boxed textarea, live counter, auto-grow, selected example chip
(() => {
  const ta = document.querySelector('#inq-message');
  if (!ta || !ta.isConnected) return;
  const wrap = document.createElement('div');
  wrap.className = 'composer';
  ta.before(wrap);
  wrap.append(ta);
  const foot = document.createElement('div');
  foot.className = 'composer-foot';
  foot.setAttribute('aria-hidden', 'true');
  foot.innerHTML = '<span>A sentence or two is plenty.</span><span><b><i></i></b><span class="count"></span></span>';
  wrap.append(foot);
  const max = Number(ta.maxLength) || 3000;
  const chips = [...document.querySelectorAll('[data-inquiry-example]')];
  const icons = { plan: '✦', debug: '⚙', improve: '↗' };
  chips.forEach((c) => { c.dataset.icon = icons[c.dataset.inquiryExample] || '•'; c.setAttribute('aria-pressed', 'false'); });
  const sync = () => {
    const n = ta.value.length;
    foot.querySelector('.count').textContent = `${n} / ${max}`;
    foot.style.setProperty('--used', Math.min(1, n / max));
    foot.classList.toggle('near', n > max * 0.9);
    ta.style.height = 'auto';
    ta.style.height = Math.min(Math.max(ta.scrollHeight, 168), 420) + 'px';
    chips.forEach((c) => c.setAttribute('aria-pressed', String(!!ta.value && ta.value === inquiryExamples.get(c.dataset.inquiryExample))));
  };
  ta.addEventListener('input', sync);
  chips.forEach((c) => c.addEventListener('click', () => requestAnimationFrame(sync)));
  sync();
})();
