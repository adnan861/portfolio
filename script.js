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
const mobileMenu = document.querySelector('#mobile-menu');
const mobileNavigation = mobileMenu.querySelector('nav');
const mobileNavigationLinks = navigationLinks.map(link => link.cloneNode(true));
mobileNavigation.append(...mobileNavigationLinks);

function closeOnBackdrop(dialog) {
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

if (typeof mobileMenu.showModal === 'function') {
  header.classList.add('is-enhanced');
  menuToggle.hidden = false;
  menuToggle.addEventListener('click', () => {
    mobileMenu.showModal();
    menuToggle.setAttribute('aria-expanded', 'true');
  });
  mobileNavigation.addEventListener('click', event => {
    if (event.target.closest('a')) mobileMenu.close();
  });
  mobileMenu.addEventListener('close', () => menuToggle.setAttribute('aria-expanded', 'false'));
  matchMedia('(max-width: 860px)').addEventListener('change', ({ matches }) => {
    if (!matches && mobileMenu.open) mobileMenu.close();
  });
  closeOnBackdrop(mobileMenu);
}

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
  const headerBottom = Math.max(0, header.getBoundingClientRect().bottom);
  const heroVisible = hero.getBoundingClientRect().bottom > headerBottom;
  const marker = headerBottom + window.innerHeight * 0.16;
  backToTop.hidden = heroVisible;
  hero.classList.toggle('is-out-of-view', !heroVisible);
  let active = navigationLinks[0];

  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= marker) active = navigationLinks[index];
  });

  navigationLinks.forEach((link, index) => {
    for (const item of [link, mobileNavigationLinks[index]]) {
      if (link === active) item.setAttribute('aria-current', 'location');
      else item.removeAttribute('aria-current');
    }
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
function refreshPageLayout() {
  queueNavigationUpdate();
  window.ScrollTrigger?.refresh(true);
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
  refreshPageLayout();
  return visible;
}

filterToggle.hidden = false;
filterToggle.addEventListener('click', () => {
  const open = filters.hidden;
  filters.hidden = !open;
  filterToggle.setAttribute('aria-expanded', String(open));
  filterToggle.textContent = open ? 'Hide Filters' : 'Filter Projects';
  refreshPageLayout();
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

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
if (window.gsap && window.ScrollTrigger && !reducedMotion.matches) {
  gsap.registerPlugin(ScrollTrigger);
  for (const section of document.querySelectorAll('main > .section, .site-footer')) {
    const content = section.querySelector('.shell');
    ScrollTrigger.create({
      trigger: section,
      start: 'top 88%',
      once: true,
      onEnter() {
        if (reducedMotion.matches) return;
        gsap.fromTo(content, { opacity: 0.84, y: 12 }, {
          opacity: 1,
          y: 0,
          duration: 0.58,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
        });
      },
    });
  }
}

const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
const formVerify = document.querySelector('#form-verify');
const sendButton = contactForm.querySelector('button[type="submit"]');
const sendLabel = sendButton.querySelector('span');
const confirmation = document.querySelector('#contact-confirmation');
const receiptKey = 'portfolio-contact-receipt';

function showContactConfirmation() {
  if (typeof confirmation.showModal === 'function') {
    formStatus.textContent = '';
    confirmation.showModal();
  } else {
    formStatus.textContent = 'Thank you. Your message was sent.';
  }
}

closeOnBackdrop(confirmation);
confirmation.addEventListener('close', () => sendButton.focus({ preventScroll: true }));

// FormSubmit redirects here after a verified native submission.
const returnUrl = new URL(location.href);
const receipt = returnUrl.searchParams.get('contact-receipt');
if (receipt) {
  returnUrl.searchParams.delete('contact-receipt');
  history.replaceState(history.state, '', returnUrl);
  try {
    if (sessionStorage.getItem(receiptKey) === receipt) {
      sessionStorage.removeItem(receiptKey);
      showContactConfirmation();
    }
  } catch {
    // A blocked storage API leaves the provider's confirmation available.
  }
}

formVerify.addEventListener('click', () => {
  if (!contactForm.reportValidity()) return;
  contactForm.elements.namedItem('_subject').value = emailSubject(contactForm.elements.subject.value);
  try {
    const receipt = crypto.randomUUID();
    const nextUrl = new URL(location.href);
    nextUrl.searchParams.set('contact-receipt', receipt);
    nextUrl.hash = 'contact';
    sessionStorage.setItem(receiptKey, receipt);
    const nextField = contactForm.elements.namedItem('_next');
    nextField.value = nextUrl.href;
    nextField.disabled = false;
  } catch {
    // FormSubmit's own confirmation page remains available.
  }
  HTMLFormElement.prototype.submit.call(contactForm);
});

function emailSubject(subject) {
  return `Portfolio enquiry: ${subject.trim()}`;
}
contactForm.addEventListener('input', () => {
  if (sendButton.disabled) return;
  formStatus.textContent = '';
  formVerify.hidden = true;
});
contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (sendButton.disabled) return;
  formVerify.hidden = true;

  if (location.protocol === 'file:') {
    formStatus.textContent = 'Open this website through its hosted URL to send a message.';
    return;
  }

  const values = Object.fromEntries(new FormData(contactForm));
  for (const field of ['name', 'email', 'subject', 'message']) {
    values[field] = values[field].trim();
  }
  if (!values.name || !values.subject || !values.message) {
    formStatus.textContent = 'Enter your name, a subject, and a message.';
    return;
  }

  const endpoint = new URL(contactForm.action);
  endpoint.pathname = '/ajax' + endpoint.pathname;
  const request = new AbortController();
  const timeout = setTimeout(() => request.abort(), 15000);
  const retryMessage = 'Delivery could not be confirmed. Try again later or use the email link.';
  sendButton.disabled = true;
  sendLabel.textContent = 'Sending…';
  formStatus.textContent = 'Sending your message…';

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...values, _subject: emailSubject(values.subject) }),
      signal: request.signal,
    });
    const result = await response.json();
    const providerMessage = typeof result.message === 'string' ? result.message : '';

    if (/activat|confirm (?:your|the) (?:email|form)/i.test(providerMessage)) {
      formStatus.textContent = 'Email delivery is awaiting one-time activation. You can also use the email link.';
    } else if (response.ok && (result.success === true || result.success === 'true')) {
      contactForm.reset();
      showContactConfirmation();
    } else if (/captcha|human verification/i.test(providerMessage)) {
      formVerify.hidden = false;
      formStatus.textContent = 'Complete verification to send your message.';
    } else {
      formStatus.textContent = retryMessage;
    }
  } catch {
    formStatus.textContent = retryMessage;
  } finally {
    clearTimeout(timeout);
    sendButton.disabled = false;
    sendLabel.textContent = 'Send Message';
  }
});
