export function setupInquiry(main, inquiryForm, routeKey) {
  const emailMe = 'or email me at yonibereket0@gmail.com.';
  function showInquiryConfirmation(email) {
    const confirmation = document.querySelector('#sent').content.cloneNode(true);
    const heading = document.createElement('h1');
    heading.textContent = confirmation.querySelector('h2').textContent;
    confirmation.querySelector('h2').replaceWith(heading);
    if (email) confirmation.querySelector('#inquiry-reply-email').textContent = email;
    document.title = 'Request sent — Yonatan';
    document.querySelector('link[rel=canonical]')?.remove();
    main.className = 'inquiry-confirmation';
    main.replaceChildren(confirmation);
    main.focus();
  }
  if (routeKey === '/inquiry-sent') {
    if (history.state?.inquirySent) showInquiryConfirmation();
    else location.replace('/start-a-project');
  }
  const inquiryExamples = new Map([
    ['plan', 'I have a website or app idea and need help deciding what to build first.'],
    ['debug', 'My app has a bug and I need help finding and fixing it.'],
    ['improve', 'I have an app and want help making the next version better.'],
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
      const wait = seconds > 90 ? Math.ceil(seconds / 60) + ' min' : seconds + 's';
      resend.textContent = seconds && !verified ? 'Resend code (' + wait + ')' : 'Resend code';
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
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-Inquiry-Id': pendingInquiry.id,
        },
        body: JSON.stringify({ action, ...fields }),
        signal: AbortSignal.timeout?.(25000),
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
        cancel: 'Cancelling the code…',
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
            codeHelp.textContent =
              'Enter the eight-digit code sent to ' +
              pendingInquiry.email +
              '. It works for 20 minutes. Check your spam folder if you don’t see it.';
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
        } else if (
          result.code === 'invalid_email' ||
          result.code === 'invalid_details' ||
          result.code === 'invalid_name' ||
          result.code === 'invalid_message'
        ) {
          focus =
            result.code === 'invalid_email'
              ? emailField
              : result.code === 'invalid_name'
                ? inquiryForm.elements.namedItem('name')
                : inquiryMessage;
          focus.setAttribute('aria-invalid', 'true');
          note.textContent = result.message || 'Check your name, email and message.';
        } else if (result.code === 'invalid_code' || result.code === 'locked') {
          codeField.setAttribute('aria-invalid', 'true');
          note.textContent =
            result.code === 'locked'
              ? 'Too many incorrect codes. Request a new code to continue.'
              : 'That code didn’t match. Check your email and try again.';
          focus = codeField;
        } else if (result.code === 'delivery_retry' || result.code === 'verified') {
          verified = true;
          note.textContent = 'Your email was verified. Choose Verify and send to retry sending.';
          focus = submit;
        } else if (result.code === 'limited') {
          const minutes = Math.ceil((result.retryAfter || 60) / 60);
          note.textContent =
            'Too many code requests. Try again in ' + minutes + (minutes === 1 ? ' minute.' : ' minutes.');
        } else if (result.code === 'verification_limited') {
          note.textContent = 'Too many verification attempts. Please try again later.';
        } else if (result.code === 'busy') {
          note.textContent = 'Your last request is still processing. Try again in a moment.';
        } else if (result.code === 'code_delivery') {
          showVerification(true);
          resendAttempt = undefined;
          codeHelp.textContent = 'If a code arrived at ' + pendingInquiry.email + ', enter it here.';
          note.textContent =
            'I couldn’t confirm the code was sent. Try Resend code when it becomes available, ' + emailMe;
          focus = codeField;
        } else {
          note.textContent =
            result.message || 'The service is unavailable. Your message is still here. Try again, ' + emailMe;
        }
      } catch {
        note.textContent = 'I couldn’t complete that step. Your message is still here. Try again, ' + emailMe;
      } finally {
        busy = false;
        updateControls();
        focus?.focus();
      }
    }

    inquiryForm.addEventListener('input', (event) => {
      if (event.target.hasAttribute('aria-invalid')) note.textContent = '';
      event.target.removeAttribute('aria-invalid');
    });
    inquiryForm.addEventListener(
      'invalid',
      (event) => {
        event.preventDefault();
        const field = inquiryForm.querySelector(':invalid:is(input,textarea)');
        if (field !== event.target) return;
        field.setAttribute('aria-invalid', 'true');
        note.textContent = {
          'inq-name': 'Enter your name.',
          'inq-email': 'Enter a valid email address.',
          'inq-message': 'Enter a message about your project.',
          'inq-code': 'Enter the eight digits from your email.',
        }[field.id];
        field.focus();
      },
      true
    );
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
          inquiryForm.elements.namedItem(field).setAttribute('aria-invalid', 'true');
          inquiryForm.elements.namedItem(field).focus();
          return;
        }
      }
      const body = JSON.stringify(fields);
      if (pendingInquiry?.body !== body)
        pendingInquiry = { body, id: crypto.randomUUID(), email: fields.email };
      runInquiryAction('start', fields);
    });
  }

  if (routeKey === '/start-a-project' && inquiryForm) inquiryForm.hidden = false;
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
    foot.innerHTML =
      '<span>A sentence or two is plenty.</span><span><b><i></i></b><span class="count"></span></span>';
    wrap.append(foot);
    const max = Number(ta.maxLength) || 3000;
    const chips = [...document.querySelectorAll('[data-inquiry-example]')];
    const icons = { plan: '✦', debug: '⚙', improve: '↗' };
    chips.forEach((c) => {
      c.dataset.icon = icons[c.dataset.inquiryExample] || '•';
      c.setAttribute('aria-pressed', 'false');
    });
    const sync = () => {
      const n = ta.value.length;
      foot.querySelector('.count').textContent = `${n} / ${max}`;
      foot.style.setProperty('--used', Math.min(1, n / max));
      foot.classList.toggle('near', n > max * 0.9);
      ta.style.height = 'auto';
      ta.style.height = Math.min(Math.max(ta.scrollHeight, 168), 420) + 'px';
      chips.forEach((c) =>
        c.setAttribute(
          'aria-pressed',
          String(!!ta.value && ta.value === inquiryExamples.get(c.dataset.inquiryExample))
        )
      );
    };
    ta.addEventListener('input', sync);
    chips.forEach((c) => c.addEventListener('click', () => requestAnimationFrame(sync)));
    sync();
  })();
}
