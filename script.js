'use strict';

document.documentElement.classList.add('js');

// Мобильное меню

const menu = document.querySelector('#navigation');
const menuButton = document.querySelector('.menu-button');

function setMenu(open) {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => {
  setMenu(!menu.classList.contains('open'));
});

function closeMenuOutside(event) {
  if (!menu.classList.contains('open')) return;
  if (menu.contains(event.target) || menuButton.contains(event.target)) return;
  setMenu(false);
}

document.addEventListener('focusin', closeMenuOutside);
document.addEventListener('pointerdown', closeMenuOutside);

menu.addEventListener('click', event => {
  const link = event.target.closest('a');

  if (!link || !menu.classList.contains('open')) return;

  setMenu(false);

  const target = document.querySelector(link.hash);

  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
});

document.addEventListener('keydown', event => {
  if (
    event.key === 'Escape' &&
    menu.classList.contains('open')
  ) {
    setMenu(false);
    menuButton.focus();
  }
});

matchMedia('(min-width: 1051px)')
  .addEventListener('change', () => setMenu(false));



// Текущий раздел

const navLinks = [...menu.querySelectorAll('a[href^="#"]')];
const sectionLinks = navLinks.map(link => ({
  link,
  section: document.querySelector(link.hash)
}));
const pageHeader = document.querySelector('.site-header');

let navigationFrame = 0;

function updateNavigation() {
  const pageHeight = document.documentElement.scrollHeight - window.innerHeight;

  const sectionLine = pageHeader.offsetHeight + Math.min(140, window.innerHeight * .2);
  let current = null;

  for (const item of sectionLinks) {
    if (item.section.getBoundingClientRect().top <= sectionLine) {
      current = item.link;
    }
  }

  if (pageHeight > 0 && window.scrollY >= pageHeight - 2) {
    current = sectionLinks[sectionLinks.length - 1].link;
  }

  for (const link of navLinks) {
    if (link === current) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }

  navigationFrame = 0;
}

function requestNavigationUpdate() {
  if (!navigationFrame) {
    navigationFrame = requestAnimationFrame(updateNavigation);
  }
}

window.addEventListener('scroll', requestNavigationUpdate, { passive: true });
window.addEventListener('resize', requestNavigationUpdate);
window.addEventListener('load', requestNavigationUpdate);
updateNavigation();

// Галерея

const cards = [
  ...document.querySelectorAll('.gallery__card')
];

const position = document.querySelector('#gallery-position');
const viewer = document.querySelector('#viewer');
const viewerTitle = document.querySelector('#viewer-title');
const viewerImage = document.querySelector('#viewer-image');
const viewerPosition = document.querySelector('#viewer-position');
const closeViewer = document.querySelector('#close-viewer');
const viewerButtons = [...viewer.querySelectorAll('button')];

let currentSlide = 0;
let currentView = 0;
let galleryTrigger;

function wrapIndex(index) {
  return (index + cards.length) % cards.length;
}

function showSlide(index) {
  currentSlide = wrapIndex(index);

  cards.forEach((card, i) => {
    card.classList.toggle('gallery__card--current', i === currentSlide);
  });

  position.textContent =
    currentSlide + 1 + ' / ' + cards.length;
}

function showView(index) {
  currentView = wrapIndex(index);

  const card = cards[currentView];

  viewerTitle.textContent =
    card.querySelector('.gallery__caption').textContent;
  viewerPosition.textContent = currentView + 1 + ' / ' + cards.length;

  const media = card
    .querySelector('.gallery__image')
    .cloneNode(true);

  const image = media.querySelector('img');

  if (image) image.loading = 'eager';

  viewerImage.replaceChildren(media);
}

document.querySelectorAll('[data-step]').forEach(button => {
  button.addEventListener('click', () => {
    showSlide(currentSlide + Number(button.dataset.step));
  });
});

document.querySelectorAll('[data-view-step]').forEach(button => {
  button.addEventListener('click', () => {
    showView(currentView + Number(button.dataset.viewStep));
  });
});

cards.forEach((card, i) => {
  card.addEventListener('click', () => {
    galleryTrigger = card;

    showSlide(i);
    showView(i);
    viewer.showModal();
    closeViewer.focus();
  });
});

let swipeStart = null;

viewerImage.addEventListener('touchstart', event => {
  if (event.touches.length !== 1) {
    swipeStart = null;
    return;
  }
  const touch = event.touches[0];
  swipeStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

viewerImage.addEventListener('touchend', event => {
  if (!swipeStart) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - swipeStart.x;
  const dy = touch.clientY - swipeStart.y;
  swipeStart = null;

  if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    showView(currentView + (dx < 0 ? 1 : -1));
  }
}, { passive: true });

viewerImage.addEventListener('touchcancel', () => {
  swipeStart = null;
});

viewer.addEventListener('click', event => {
  if (event.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) {
    viewer.close();
  }
});

closeViewer.addEventListener('click', () => {
  viewer.close();
});

viewer.addEventListener('close', () => {
  galleryTrigger?.focus();
});

viewer.addEventListener('keydown', event => {
  if (event.key === 'Tab') {
    const first = viewerButtons[0];
    const last = viewerButtons[viewerButtons.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
    return;
  }

  if (
    event.key === 'ArrowLeft' ||
    event.key === 'ArrowRight'
  ) {
    event.preventDefault();

    showView(
      currentView + (event.key === 'ArrowLeft' ? -1 : 1)
    );
  }
});

showSlide(0);


// Форма обратной связи

const form = document.querySelector('#contact-form');

const submit = form.querySelector('button[type="submit"]');
const formStatus = document.querySelector('#form-status');
const endpoint = form.dataset.endpoint?.trim();

const fields = [
  form.elements.name,
  form.elements.email,
  form.elements.message
];

if (endpoint) {
  form.action = endpoint;
} else {
  document.querySelector('#form-note').textContent =
    'Отправка сообщений через сайт сейчас недоступна.';
}


// Проверка полей формы

function validate(field) {
  const value = field.value.trim();

  let error = '';

  if (
    field.name === 'name' &&
    (value.length < 2 || value.length > 60)
  ) {
    error = 'Введите имя длиной от 2 до 60 символов.';
  } else if (
    field.name === 'email' &&
    (!value || field.validity.typeMismatch)
  ) {
    error =
      'Введите адрес электронной почты, например name@example.com.';
  } else if (
    field.name === 'message' &&
    (value.length < 3 || value.length > 1000)
  ) {
    error = 'Введите сообщение длиной от 3 до 1000 символов.';
  }

  const message = document.querySelector(
    '#' + field.id + '-error'
  );

  message.textContent = error;
  message.hidden = !error;

  field.setAttribute(
    'aria-invalid',
    String(Boolean(error))
  );

  return !error;
}

fields.forEach(field => {
  field.addEventListener('input', () => {
    if (field.getAttribute('aria-invalid') === 'true') {
      validate(field);
    }
  });
});


// Обработка отправки формы

form.addEventListener('submit', async event => {
  event.preventDefault();

  if (submit.disabled) return;

  const invalid = fields.filter(field => !validate(field));

  if (invalid.length) {
    formStatus.textContent = 'Проверьте выделенные поля.';

    invalid[0].focus();

    return;
  }

  if (!endpoint) {
    formStatus.textContent =
      'Поля заполнены правильно. Отправка сообщений через сайт сейчас недоступна.';

    return;
  }

  const data = new FormData(form);

  fields.forEach(field => {
    data.set(field.name, field.value.trim());
  });

  submit.disabled = true;
  formStatus.textContent = 'Отправляем сообщение…';

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: data,
      headers: {
        Accept: 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Form service rejected the message');
    }

    form.reset();

    formStatus.textContent = 'Спасибо! Сообщение отправлено.';

  } catch {
    formStatus.textContent =
      'Не удалось отправить сообщение. Проверьте соединение и попробуйте ещё раз.';

  } finally {
    submit.disabled = false;
  }
});


// Фоновое видео

const heroVideo = document.querySelector('#hero-video');
const videoSource = heroVideo.dataset.src.trim();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function updateHeroVideo() {
  if (!videoSource) return;

  if (reducedMotion.matches) {
    heroVideo.pause();
    heroVideo.classList.remove('is-visible');
    return;
  }

  if (!heroVideo.hasAttribute('src')) {
    heroVideo.src = videoSource;
  }

  heroVideo.play().catch(() => {
    heroVideo.classList.remove('is-visible');
  });
}

heroVideo.addEventListener('playing', () => {
  if (!reducedMotion.matches) heroVideo.classList.add('is-visible');
});

heroVideo.addEventListener('error', () => {
  heroVideo.classList.remove('is-visible');
  if (heroVideo.hasAttribute('src')) {
    heroVideo.removeAttribute('src');
    heroVideo.load();
  }
});

if (document.readyState === 'complete') updateHeroVideo();
else window.addEventListener('load', updateHeroVideo, { once: true });
reducedMotion.addEventListener('change', () => {
  if (document.readyState === 'complete') updateHeroVideo();
});


// Звуковой эффект

const staffBell = document.querySelector('#staff-bell');

const staffCallStatus = document.querySelector(
  '#staff-call-status'
);

let bellAudio;

async function ringStaffBell() {
  const AudioContext =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) return;

  bellAudio ??= new AudioContext();

  if (bellAudio.state !== 'running') {
    await bellAudio.resume();
  }

  const start = bellAudio.currentTime;

  const partials = [
    [1690, 0.17, 0.38],
    [2470, 0.085, 0.26],
    [3430, 0.038, 0.15],
    [4580, 0.018, 0.055],
    [510, 0.05, 0.03]
  ];

  for (const [frequency, amplitude, duration] of partials) {
    const tone = bellAudio.createOscillator();
    const volume = bellAudio.createGain();

    tone.frequency.value = frequency;

    volume.gain.setValueAtTime(0.001, start);

    volume.gain.linearRampToValueAtTime(
      amplitude,
      start + 0.0015
    );

    volume.gain.exponentialRampToValueAtTime(
      0.001,
      start + duration
    );

    tone.connect(volume).connect(bellAudio.destination);

    tone.start(start);
    tone.stop(start + duration);
  }
}

staffBell.addEventListener('click', () => {
  staffCallStatus.textContent = 'Демонстрационный вызов.';

  ringStaffBell().catch(() => {
    staffCallStatus.textContent =
      'Демонстрационный вызов. Звук недоступен.';
  });
});