'use strict';

document.documentElement.classList.add('js');

const imagePaths = {
  portrait: 'img/portrait.jpg',
  owner: 'img/owner.jpg',
  founder: 'img/founder.jpg',
  facade: 'img/facade.jpg',
  interior: 'img/interior.jpg',
  counter: 'img/counter.jpg',
  food: 'img/food.jpg',
  team: 'img/team.jpg',
};

const imageDescriptions = {
  portrait: 'Портрет Густаво Фринга',
  owner: 'Густаво Фринг у ресторана Los Pollos Hermanos',
  founder: 'Густаво Фринг в ресторане',
  facade: 'Фасад ресторана Los Pollos Hermanos',
  interior: 'Гостевой зал ресторана',
  counter: 'Стойка выдачи заказов',
  food: 'Фирменное блюдо',
  team: 'Команда ресторана',
};

for (const slot of document.querySelectorAll('[data-image]')) {
  const key = slot.dataset.image;

  if (!imagePaths[key]) continue;

  const image = new Image();

  image.alt = imageDescriptions[key];
  image.loading = slot.classList.contains('hero-image')
    ? 'eager'
    : 'lazy';

  const fallback = [...slot.childNodes];

  image.addEventListener(
    'error',
    () => slot.replaceChildren(...fallback),
    { once: true }
  );

  slot.replaceChildren(image);
  image.src = imagePaths[key];
}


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

matchMedia('(min-width: 900px)')
  .addEventListener('change', () => setMenu(false));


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
    // При сужении окна исходный кадр должен остаться доступным для фокуса.
    showSlide(i);
    showView(i);
    viewer.showModal();
    closeViewer.focus();
  });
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
const status = document.querySelector('#form-status');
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
    status.textContent = 'Проверьте выделенные поля.';

    invalid[0].focus();

    return;
  }

  if (!endpoint) {
    status.textContent =
      'Поля заполнены правильно. Отправка сообщений через сайт сейчас недоступна.';

    return;
  }

  const data = new FormData(form);

  fields.forEach(field => {
    data.set(field.name, field.value.trim());
  });

  submit.disabled = true;
  status.textContent = 'Отправляем сообщение…';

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

    status.textContent = 'Спасибо! Сообщение отправлено.';

  } catch {
    status.textContent =
      'Не удалось отправить сообщение. Проверьте соединение и попробуйте ещё раз.';

  } finally {
    submit.disabled = false;
  }
});


// До загрузки страницы браузер показывает статичный кадр из ролика.

const heroVideo = document.querySelector('#hero-video');

const videoSource = heroVideo.dataset.src.trim();

const reducedMotion = matchMedia(
  '(prefers-reduced-motion: reduce)'
);

function updateHeroVideo() {
  if (!videoSource) return;

  if (reducedMotion.matches) {
    heroVideo.pause();
    return;
  }

  if (document.readyState !== 'complete') return;

  if (!heroVideo.hasAttribute('src')) {
    heroVideo.src = videoSource;
  }

  heroVideo.play().catch(() => {
    // При запрете автозапуска остаётся статичный кадр.
  });
}

heroVideo.addEventListener('error', () => {
  heroVideo.removeAttribute('src');
  heroVideo.load();
});

reducedMotion.addEventListener('change', updateHeroVideo);

if (document.readyState === 'complete') {
  updateHeroVideo();
} else {
  window.addEventListener('load', updateHeroVideo, { once: true });
}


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
