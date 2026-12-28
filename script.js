document.documentElement.classList.add('js');

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.primary-nav');

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    navigation.classList.toggle('is-open', !isOpen);
  });

  navigation.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      navigation.classList.remove('is-open');
    });
  });
}

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -25px 0px' });
  revealItems.forEach((item, index) => {
    item.style.transitionDelay = (index % 3) * 70 + 'ms';
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const pageHeader = document.querySelector('.site-header');
const scrollRoot = document.documentElement;
const sectionLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];
const observedSections = sectionLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);
let scrollFramePending = false;

function updateScrollDetails() {
  const scrollableDistance = scrollRoot.scrollHeight - window.innerHeight;
  const progress = scrollableDistance > 0 ? window.scrollY / scrollableDistance : 0;
  scrollRoot.style.setProperty('--scroll-progress', String(Math.min(1, Math.max(0, progress))));
  if (pageHeader) pageHeader.classList.toggle('is-scrolled', window.scrollY > 16);

  let activeSection = null;
  for (const section of observedSections) {
    const bounds = section.getBoundingClientRect();
    if (bounds.top <= 150 && bounds.bottom > 150) activeSection = section;
  }
  sectionLinks.forEach((link) => {
    if (activeSection && link.getAttribute('href') === '#' + activeSection.id) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
  scrollFramePending = false;
}

window.addEventListener('scroll', () => {
  if (!scrollFramePending) {
    scrollFramePending = true;
    window.requestAnimationFrame(updateScrollDetails);
  }
}, { passive: true });
updateScrollDetails();

const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (canTilt) {
  document.querySelectorAll('[data-tilt]').forEach((element) => {
    element.addEventListener('pointermove', (event) => {
      const bounds = element.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      element.style.setProperty('--tilt-x', (-y * 3.2).toFixed(2) + 'deg');
      element.style.setProperty('--tilt-y', (x * 4).toFixed(2) + 'deg');
    });
    element.addEventListener('pointerleave', () => {
      element.style.setProperty('--tilt-x', '0deg');
      element.style.setProperty('--tilt-y', '0deg');
    });
  });
}

const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');
if (contactForm && formStatus) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const officeEmail = 'ADD_REAL_OFFICE_EMAIL_HERE';

    if (officeEmail === 'ADD_REAL_OFFICE_EMAIL_HERE') {
      formStatus.textContent = 'Before sending, add the office email in script.js. Your message has not been sent.';
      return;
    }

    const subject = encodeURIComponent('Consultation request — ' + formData.get('matter'));
    const body = encodeURIComponent(
      'Name: ' + formData.get('name') + '\n' +
      'Email: ' + formData.get('email') + '\n' +
      'Matter: ' + formData.get('matter') + '\n\n' +
      'Message:\n' + formData.get('message')
    );
    window.location.href = 'mailto:' + officeEmail + '?subject=' + subject + '&body=' + body;
  });
}
