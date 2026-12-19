const routeKey = window.location.pathname.replace(/\/$/, '') || '/';

const main = document.querySelector('#main-content');
const inquiryForm = document.querySelector('#contact-form');

const mobileLayout = window.matchMedia('(max-width: 820px)');

if (routeKey === '/') {
  const faqToggle = main.querySelector('.mobile-faq-toggle');
  faqToggle.addEventListener('click', () => {
    faqToggle.setAttribute('aria-expanded', String(faqToggle.getAttribute('aria-expanded') === 'false'));
  });

  function followLegacyLink() {
    if (['#capabilities', '#engagements', '#starting-point'].includes(location.hash))
      location.replace('#services');
    if (location.hash === '#process' && mobileLayout.matches) location.replace('/process');
    if (location.hash === '#contact') location.replace('/start-a-project');
  }
  window.addEventListener('hashchange', followLegacyLink);
  followLegacyLink();
}

const menu = document.querySelector('.nav-toggle');
const links = [...document.querySelectorAll('#navigation a')];
function isOpen() {
  return menu.getAttribute('aria-expanded') === 'true';
}
function closeMenu() {
  if (!isOpen()) return;
  menu.setAttribute('aria-expanded', 'false');
  menu.focus({ preventScroll: true });
}
menu.addEventListener('click', () => {
  if (isOpen()) return closeMenu();
  menu.setAttribute('aria-expanded', 'true');
  links[0].focus();
});
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (!isOpen()) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    closeMenu();
  }
  if (event.key !== 'Tab') return;
  const items = [menu, ...links];
  const next = items.indexOf(document.activeElement) + (event.shiftKey ? -1 : 1);
  event.preventDefault();
  items[(next + items.length) % items.length].focus();
});
mobileLayout.addEventListener('change', closeMenu);

if (inquiryForm) {
  import('/contact.js')
    .then((module) => module.setupInquiry(main, inquiryForm, routeKey))
    .catch(() => {
      inquiryForm.hidden = true;
      const status = document.querySelector('.inquiry-or');
      status.textContent = 'The form could not load. Please contact me directly.';
      status.setAttribute('role', 'status');
    });
}
if (document.querySelector('.featured-work')) {
  import('/studio.js')
    .then((module) => module.init())
    .catch(() => {
      // The static project, sculpture and navigation are usable independently.
      document.querySelectorAll('.views').forEach((view) => (view.hidden = true));
    });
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
