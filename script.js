const root = document.documentElement;
const themeToggle = document.querySelector('#theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');
const themeKey = 'adnan-portfolio-theme';

function setTheme(theme) {
  root.dataset.theme = theme;
  themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
  themeColor.content = theme === 'dark' ? '#282017' : '#faf7f1';
}

let preferredTheme;
try {
  preferredTheme = localStorage.getItem(themeKey);
} catch {
  // The control remains available when the browser blocks local storage.
}
setTheme(preferredTheme === 'dark' ? 'dark' : 'light');
themeToggle.hidden = false;
themeToggle.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(theme);
  try {
    localStorage.setItem(themeKey, theme);
  } catch {
    // The selection still applies to the current page.
  }
});

const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('#menu-toggle');
const navigation = document.querySelector('#site-nav');
const navigationLinks = [...navigation.querySelectorAll('a')];

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

header.classList.add('is-enhanced');
menuToggle.hidden = false;
menuToggle.addEventListener('click', () => {
  setMenu(menuToggle.getAttribute('aria-expanded') === 'false');
});
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});
matchMedia('(max-width: 720px)').addEventListener('change', () => setMenu(false));

const sections = navigationLinks.map((link) => document.querySelector(link.hash));
const hero = document.querySelector('#home');
const heroTitle = document.querySelector('#hero-title');
const backToTop = document.querySelector('#back-to-top');

backToTop.addEventListener('click', (event) => {
  event.preventDefault();
  heroTitle.focus({ preventScroll: true });
  history.replaceState(history.state, '', backToTop.hash);
  window.scrollTo({ top: 0 });
});

function updateNavigation() {
  const headerBottom = header.getBoundingClientRect().bottom;
  const heroVisible = hero.getBoundingClientRect().bottom > headerBottom;
  const marker = headerBottom + window.innerHeight * 0.16;
  backToTop.hidden = heroVisible;
  hero.classList.toggle('is-out-of-view', !heroVisible);
  let active = navigationLinks[0];

  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= marker) active = navigationLinks[index];
  });

  navigationLinks.forEach((link) => {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

let navigationFrame;
function queueNavigationUpdate() {
  if (navigationFrame !== undefined) return;
  navigationFrame = requestAnimationFrame(() => {
    navigationFrame = undefined;
    updateNavigation();
  });
}
window.addEventListener('scroll', queueNavigationUpdate, { passive: true });
window.addEventListener('resize', queueNavigationUpdate);
window.addEventListener('load', queueNavigationUpdate);
updateNavigation();

const filterToggle = document.querySelector('#filter-toggle');
const filters = document.querySelector('#project-filters');
const filterButtons = [...filters.querySelectorAll('button')];
const projects = [...document.querySelectorAll('#project-grid .project')];
const filterStatus = document.querySelector('#filter-status');
const projectDisclosure = document.querySelector('#project-disclosure');
const previewCount = 3;
let selectedCategory = 'all';
let showAllProjects = false;

function renderProjects() {
  const matching = selectedCategory === 'all'
    ? projects
    : projects.filter((project) => project.dataset.category === selectedCategory);
  const visible = showAllProjects ? matching : matching.slice(0, previewCount);

  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === selectedCategory));
  }
  for (const project of projects) {
    const show = visible.includes(project);
    project.classList.toggle('is-revealed', show && project.hidden);
    project.hidden = !show;
  }

  projectDisclosure.hidden = matching.length <= previewCount;
  projectDisclosure.setAttribute('aria-expanded', String(showAllProjects));
  projectDisclosure.textContent = showAllProjects ? 'Show Less' : 'Show More';
  filterStatus.textContent = `Showing ${visible.length} of ${matching.length} projects.`;
  queueNavigationUpdate();
  return visible;
}

filterToggle.hidden = false;
filterToggle.addEventListener('click', () => {
  const open = filters.hidden;
  filters.hidden = !open;
  filterToggle.setAttribute('aria-expanded', String(open));
  filterToggle.textContent = open ? 'Hide Filters' : 'Filter Projects';
  if (!open && selectedCategory !== 'all') {
    selectedCategory = 'all';
    showAllProjects = false;
    renderProjects();
  }
});
filters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-filter]');
  if (!button || button.dataset.filter === selectedCategory) return;
  selectedCategory = button.dataset.filter;
  showAllProjects = false;
  renderProjects();
});
projectDisclosure.addEventListener('click', () => {
  showAllProjects = !showAllProjects;
  const visible = renderProjects();
  if (showAllProjects) {
    const firstAdditionalProject = visible[previewCount].querySelector('.project-link');
    firstAdditionalProject.focus({ preventScroll: true });
    firstAdditionalProject.scrollIntoView({ block: 'nearest' });
  } else {
    projectDisclosure.scrollIntoView({ block: 'nearest' });
  }
});
renderProjects();

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('section-entered');
      revealObserver.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });

  const revealTargets = document.querySelectorAll(
    '.about-grid > *, .center-heading, .services-grid, .skills-grid, .split-heading, ' +
    '.project-grid, .experience-grid, .case-grid > *, .design-grid, .contact-grid > *, .footer-grid'
  );
  for (const target of revealTargets) revealObserver.observe(target);
}

const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
const emailDraft = document.querySelector('#email-draft');
const contactEmail = document.querySelector('.contact-details a[href^="mailto:"]').href;

contactForm.hidden = false;
contactForm.addEventListener('input', () => {
  emailDraft.hidden = true;
  formStatus.hidden = true;
});
contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = new FormData(contactForm);
  const sender = form.get('name').trim();
  const email = form.get('email').trim();
  const subject = form.get('subject').trim();
  const message = form.get('message').trim();

  formStatus.hidden = false;
  if (!sender || !subject || !message) {
    formStatus.textContent = 'Please enter your name, a subject, and a message.';
    return;
  }
  const body = `${message}\n\nFrom ${sender} (${email})`;
  formStatus.textContent = 'Your draft is ready to open in your email app.';
  emailDraft.hidden = false;
  emailDraft.href = `${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
