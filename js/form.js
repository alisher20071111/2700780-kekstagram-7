const form = document.querySelector('.img-upload__form');
const fileInput = document.querySelector('#upload-file');
const overlay = document.querySelector('.img-upload__overlay');
const cancelButton = document.querySelector('.img-upload__cancel');

const hashtagsInput = form.querySelector('.text__hashtags');
const commentInput = form.querySelector('.text__description');

const previewImage = form.querySelector('.img-upload__preview img');
const scaleSmaller = form.querySelector('.scale__control--smaller');
const scaleBigger = form.querySelector('.scale__control--bigger');
const scaleValue = form.querySelector('.scale__control--value');

const effectsList = form.querySelector('.effects__list');
const effectLevel = form.querySelector('.img-upload__effect-level');
const sliderElement = form.querySelector('.effect-level__slider');
const effectLevelValue = form.querySelector('.effect-level__value');

const submitButton = form.querySelector('.img-upload__submit');

const SCALE_STEP = 25;
const SCALE_MIN = 25;
const SCALE_MAX = 100;
const MAX_HASHTAGS = 5;
const MAX_COMMENT_LENGTH = 140;
const MAX_COMMENTS_LENGTH = 20;

const FILE_TYPES = ['jpg', 'jpeg', 'png', 'webp'];

const pristine = new Pristine(form, {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'has-danger',
  successClass: 'has-success',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextTag: 'div',
  errorTextClass: 'pristine-error'
});


let currentScale = 100;

const updateScale = () => {
  scaleValue.value = `${currentScale}%`;
  previewImage.style.transform = `scale(${currentScale / 100})`;
};

scaleSmaller.addEventListener('click', () => {
  if (currentScale > SCALE_MIN) {
    currentScale -= SCALE_STEP;
    updateScale();
  }
});

scaleBigger.addEventListener('click', () => {
  if (currentScale < SCALE_MAX) {
    currentScale += SCALE_STEP;
    updateScale();
  }
});


const getHashtags = (value) =>
  value.trim().split(/\s+/).filter(Boolean);

const isValidHashtag = (hashtag) =>
  /^#[a-zа-яё0-9]{1,19}$/i.test(hashtag);

const hasValidHashtagCount = (value) =>
  getHashtags(value).length <= MAX_HASHTAGS;

const hasValidHashtags = (value) =>
  getHashtags(value).every(isValidHashtag);

const hasNoDuplicates = (value) => {
  const hashtags = getHashtags(value).map((tag) => tag.toLowerCase());

  return new Set(hashtags).size === hashtags.length;
};

pristine.addValidator(
  hashtagsInput,
  hasValidHashtagCount,
  'Нельзя указать больше пяти хэш-тегов'
);

pristine.addValidator(
  hashtagsInput,
  hasValidHashtags,
  'Хэш-тег должен начинаться с # и содержать только буквы и цифры'
);

pristine.addValidator(
  hashtagsInput,
  hasNoDuplicates,
  'Хэш-теги не должны повторяться'
);

pristine.addValidator(
  commentInput,
  (value) => value.length <= MAX_COMMENT_LENGTH,
  'Комментарий не должен быть длиннее 140 символов'
);


const effects = {
  none: {
    min: 0,
    max: 100,
    step: 1,
    start: 100,
    filter: () => ''
  },
  chrome: {
    min: 0,
    max: 1,
    step: 0.1,
    start: 1,
    filter: (value) => `grayscale(${value})`
  },
  sepia: {
    min: 0,
    max: 1,
    step: 0.1,
    start: 1,
    filter: (value) => `sepia(${value})`
  },
  marvin: {
    min: 0,
    max: 100,
    step: 1,
    start: 100,
    filter: (value) => `invert(${value}%)`
  },
  phobos: {
    min: 0,
    max: 3,
    step: 0.1,
    start: 3,
    filter: (value) => `blur(${value}px)`
  },
  heat: {
    min: 1,
    max: 3,
    step: 0.1,
    start: 3,
    filter: (value) => `brightness(${value})`
  }
};

let currentEffect = 'none';
let sliderInstance = null;

const updateEffect = (value) => {
  const effect = effects[currentEffect];

  previewImage.style.filter = effect.filter(value);
  effectLevelValue.value = value;
};

const destroySlider = () => {
  if (sliderElement && sliderElement.noUiSlider) {
    sliderElement.noUiSlider.destroy();
  }

  sliderInstance = null;
};

const createSlider = (effectName) => {
  const effect = effects[effectName];

  destroySlider();

  if (!sliderElement || !window.noUiSlider) {
    return;
  }

  window.noUiSlider.create(sliderElement, {
    range: {
      min: effect.min,
      max: effect.max
    },
    start: effect.start,
    step: effect.step,
    connect: 'lower'
  });

  sliderInstance = sliderElement.noUiSlider;

  sliderInstance.on('update', (values, handle) => {
    updateEffect(Number(values[handle]));
  });
};

const changeEffect = (effectName) => {
  currentEffect = effectName;

  previewImage.className = `effects__preview--${effectName}`;

  if (effectName === 'none') {
    previewImage.style.filter = '';
    effectLevel.classList.add('hidden');
    destroySlider();
    return;
  }

  effectLevel.classList.remove('hidden');

  createSlider(effectName);
};

effectsList.addEventListener('change', (evt) => {
  if (evt.target.matches('.effects__radio')) {
    changeEffect(evt.target.value);
  }
});


let previewUrl = null;
const initialPreviewSrc = previewImage.src;

const effectPreviews = form.querySelectorAll('.effects__preview');

const initialEffectBackgrounds = Array.from(effectPreviews).map(
  (element) => element.style.backgroundImage
);

const loadPreview = () => {
  const file = fileInput.files[0];

  if (!file) {
    return;
  }

  const fileName = file.name.toLowerCase();
  const fileExtension = fileName.split('.').pop();

  if (!FILE_TYPES.includes(fileExtension)) {
    fileInput.setCustomValidity('Выберите изображение JPG, PNG или WebP');
    fileInput.reportValidity();
    fileInput.setCustomValidity('');
    fileInput.value = '';
    return;
  }

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }

  previewUrl = URL.createObjectURL(file);

  previewImage.src = previewUrl;

  effectPreviews.forEach((element) => {
    element.style.backgroundImage = `url("${previewUrl}")`;
  });

  openForm();
};

fileInput.addEventListener('change', loadPreview);


const openForm = () => {
  overlay.classList.remove('hidden');
  document.body.classList.add('modal-open');

  document.addEventListener('keydown', onDocumentKeydown);
};


const resetEffects = () => {
  currentEffect = 'none';

  const originalEffect = form.querySelector('#effect-none');

  if (originalEffect) {
    originalEffect.checked = true;
  }

  previewImage.style.filter = '';
  previewImage.className = 'effects__preview--none';

  effectLevel.classList.add('hidden');

  destroySlider();

  if (sliderElement && window.noUiSlider) {
    createSlider('none');
  }

  effectPreviews.forEach((element, index) => {
    element.style.backgroundImage = initialEffectBackgrounds[index];
  });
};


const closeForm = () => {
  form.reset();

  overlay.classList.add('hidden');
  document.body.classList.remove('modal-open');

  fileInput.value = '';

  currentScale = 100;
  updateScale();

  previewImage.src = initialPreviewSrc;

  previewImage.style.filter = '';
  previewImage.style.transform = '';

  resetEffects();

  pristine.reset();

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }

  document.removeEventListener('keydown', onDocumentKeydown);
};

function onDocumentKeydown(evt) {
  if (evt.key !== 'Escape') {
    return;
  }

  const activeElement = document.activeElement;

  if (
    activeElement === hashtagsInput ||
    activeElement === commentInput
  ) {
    return;
  }

  const message = document.querySelector('.success, .error');

  if (message) {
    closeMessage(message);
    return;
  }

  evt.preventDefault();
  closeForm();
}

cancelButton.addEventListener('click', closeForm);


const closeMessage = (message) => {
  if (message) {
    message.remove();
  }
};

const showMessage = (type) => {
  const template = document.querySelector(`#${type}`);

  if (!template) {
    return;
  }

  const message = template.content.firstElementChild.cloneNode(true);

  document.body.append(message);

  const inner = message.querySelector(`.${type}__inner`);
  const button = message.querySelector(`.${type}__button`);

  button.addEventListener('click', () => closeMessage(message));

  message.addEventListener('click', (evt) => {
    if (!inner.contains(evt.target)) {
      closeMessage(message);
    }
  });
};


const sendData = async (data) => {
  submitButton.disabled = true;

  try {
    const response = await fetch(
      'https://29.javascript.htmlacademy.pro/kekstagram',
      {
        method: 'POST',
        body: data
      }
    );

    if (!response.ok) {
      throw new Error('Ошибка отправки данных');
    }

    closeForm();
    showMessage('success');
  } catch {
    showMessage('error');
  } finally {
    submitButton.disabled = false;
  }
};

form.addEventListener('submit', (evt) => {
  evt.preventDefault();

  if (!pristine.validate()) {
    return;
  }

  sendData(new FormData(form));
});


const initForm = () => {
  updateScale();
  effectLevel.classList.add('hidden');
};

initForm();

export { initForm };
