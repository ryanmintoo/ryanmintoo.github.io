'use strict';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// sidebar toggle (mobile and tablet)
const sidebarBtn = $('[data-sidebar-btn]');
sidebarBtn.addEventListener('click', () => {
  const open = $('[data-sidebar]').classList.toggle('active');
  sidebarBtn.setAttribute('aria-expanded', open);
  sidebarBtn.setAttribute('aria-label', open ? 'Hide contacts' : 'Show contacts');
  sidebarBtn.querySelector('span').textContent = open ? 'Hide Contacts' : 'Show Contacts';
});

// tabbed pages, linkable through the URL hash (#resume, #blog, ...)
function showPage(name) {
  if (!$$('[data-page]').some((p) => p.dataset.page === name)) name = 'about';
  $$('[data-page]').forEach((p) => p.classList.toggle('active', p.dataset.page === name));
  $$('[data-nav-link]').forEach((b) => {
    const on = b.dataset.navLink === name;
    b.classList.toggle('active', on);
    on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}
$$('[data-nav-link]').forEach((b) => b.addEventListener('click', () => {
  history.pushState(null, '', '#' + b.dataset.navLink);
  showPage(b.dataset.navLink);
}));
window.addEventListener('popstate', () => showPage(location.hash.slice(1)));
showPage(location.hash.slice(1));

// portfolio filter
const select = $('[data-select]');
const toggleSelect = (open) => {
  select.classList.toggle('active', open);
  select.setAttribute('aria-expanded', open);
};
function filterProjects(value, label) {
  $$('[data-filter-item]').forEach((item) =>
    item.classList.toggle('active', value === 'all' || item.dataset.category === value));
  $$('[data-filter-btn]').forEach((b) => b.classList.toggle('active', b.dataset.filterBtn === value));
  $('[data-select-value]').textContent = label;
}
select.addEventListener('click', () => toggleSelect(!select.classList.contains('active')));
$$('[data-filter-btn]').forEach((b) =>
  b.addEventListener('click', () => filterProjects(b.dataset.filterBtn, b.textContent)));
$$('[data-select-item]').forEach((b) => b.addEventListener('click', () => {
  filterProjects(b.dataset.selectItem, b.textContent);
  toggleSelect(false);
}));

// project details modal
const modal = $('[data-modal-container]');
const overlay = $('[data-overlay]');
const closeBtn = $('[data-modal-close-btn]');
let opener = null;
function setModal(open) {
  modal.classList.toggle('active', open);
  overlay.classList.toggle('active', open);
  $('main .sidebar').inert = open;
  $$('.navbar, [data-page]').forEach((el) => (el.inert = open));
  if (open) closeBtn.focus();
  else if (opener) opener.focus();
}
$$('[data-project]').forEach((card) => card.addEventListener('click', () => {
  opener = card;
  $('[data-modal-title]').textContent = card.querySelector('.project-title').textContent;
  $('[data-modal-category]').textContent = card.querySelector('.project-category').textContent;
  $('[data-modal-text]').textContent = card.dataset.detail;
  setModal(true);
}));
closeBtn.addEventListener('click', () => setModal(false));
overlay.addEventListener('click', () => setModal(false));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (modal.classList.contains('active')) setModal(false);
  toggleSelect(false);
});

// contact form: static site, so hand the message to the visitor's email app
const form = $('[data-form]');
form.addEventListener('input', () => { $('[data-form-btn]').disabled = !form.checkValidity(); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const subject = 'Portfolio message from ' + data.get('fullname');
  const body = data.get('message') + '\n\n' + data.get('fullname') + ' (' + data.get('email') + ')';
  location.href = 'mailto:ryanmintoo@vt.edu?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
});
