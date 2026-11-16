const clock = document.querySelector('#clock');
const year = document.querySelector('#year');

function updateClock() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'Etc/GMT-9', hour: '2-digit', minute: '2-digit', hour12: false });
  clock.textContent = formatter.format(now);
}

updateClock();
setInterval(updateClock, 30000);
year.textContent = new Date().getFullYear();

const tabs = [...document.querySelectorAll('.tab-button')];
const panels = [...document.querySelectorAll('.stage-panel')];

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
    });
    panels.forEach((panel) => { panel.hidden = panel.id !== `stage-${tab.dataset.stage}`; });
  });
});

const form = document.querySelector('#contact-form');
const note = document.querySelector('#form-note');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submit = form.querySelector('.submit-button');
  const endpoint = form.dataset.endpoint.trim();
  const payload = Object.fromEntries(new FormData(form).entries());

  submit.disabled = true;
  submit.textContent = endpoint ? 'Sending…' : 'Ready for connection';

  if (!endpoint) {
    note.textContent = 'The form is validated and ready. Connect a backend endpoint when you want to receive messages.';
    note.style.color = 'var(--ink)';
    submit.disabled = false;
    return;
  }

  try {
    const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!response.ok) throw new Error('Request failed');
    note.textContent = 'Thanks — your note is on its way.';
    note.style.color = 'var(--ink)';
    form.reset();
    submit.textContent = 'Note sent ✓';
  } catch {
    note.textContent = 'That did not go through. Please try again or connect a different endpoint.';
    note.style.color = 'var(--ink)';
    submit.textContent = 'Try again →';
  } finally {
    submit.disabled = false;
  }
});
