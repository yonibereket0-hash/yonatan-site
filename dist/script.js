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
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = form.elements.name.value.trim();
  note.textContent = `Thanks, ${name || 'there'}. Your note is ready to connect to an inbox.`;
  note.style.color = 'var(--ink)';
  form.querySelector('.submit-button').innerHTML = 'Note captured <span aria-hidden="true">✓</span>';
});
