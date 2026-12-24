import { sendPhoto } from './api.js';
import { showMessage } from './messages.js';

const SCALE_STEP = 25;
const SCALE_MIN = 25;
const SCALE_MAX = 100;
const MAX_HASHTAG_COUNT = 5;
const MAX_COMMENT_LENGTH = 140;
const HASHTAG_PATTERN = /^#[\p{L}\p{N}]{1,19}$/u;

const FILE_TYPES = ['jpg', 'jpeg', 'png', 'webp'];

const EFFECTS = {
  chrome: {
    min: 0,
    max: 1,
    step: 0.1,
    start: 1,
    getFilter: (value) => `grayscale(${value})`
  },
  sepia: {
    min: 0,
    max: 1,
    step: 0.1,
    start: 1,
    getFilter: (value) => `sepia(${value})`
  },
  marvin: {
    min: 0,
    max: 100,
    step: 1,
    start: 100,
    getFilter: (value) => `invert(${value}%)`
  },
  phobos: {
    min: 0,
    max: 3,
    step: 0.1,
    start: 3,
    getFilter: (value) => `blur(${value}px)`
  },
  heat: {
    min: 1,
    max: 3,
    step: 0.1,
    start: 3,
    getFilter: (value) => `brightness(${value})`
  }
};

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

const effectPreviews = form.querySelectorAll('.effects__preview');
const initialPreviewSrc = previewImage.src;
const initialEffectBackgrounds = Array.from(effectPreviews, (element) => element.style.backgroundImage);
const submitButton = form.querySelector('.img-upload__submit');

const pristine = new Pristine(form, {
  classTo: 'img-upload__field-wrapper',
  errorClass: 'has-danger',
  successClass: 'has-success',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextTag: 'div',
  errorTextClass: 'pristine-error'
});

let currentScale = SCALE_MAX;
let currentEffect = 'none';
let uploadController = null;
let previewUrl = null;
let hashtagError = '';

const updateScale = () => {
  scaleValue.value = `${currentScale}%`;
  previewImage.style.transform = `scale(${currentScale / SCALE_MAX})`;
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

const getHashtagError = (value) => {
  const hashtags = value.toLowerCase().match(/\S+/g) || [];

  if (hashtags.length > MAX_HASHTAG_COUNT) {
    return 'Нельзя указать больше пяти хэш-тегов';
  }

  const uniqueHashtags = new Set();

  for (const hashtag of hashtags) {
    if (!HASHTAG_PATTERN.test(hashtag)) {
      return 'После # укажите от 1 до 19 букв или цифр';
    }

    if (uniqueHashtags.has(hashtag)) {
      return 'Хэш-теги не должны повторяться';
    }

    uniqueHashtags.add(hashtag);
  }

  return '';
};

const validateHashtags = (value) => {
  hashtagError = getHashtagError(value);
  return !hashtagError;
};

pristine.addValidator(hashtagsInput, validateHashtags, () => hashtagError);

pristine.addValidator(
  commentInput,
  (value) => value.length <= MAX_COMMENT_LENGTH,
  'Комментарий не должен быть длиннее 140 символов'
);

const updateEffect = (value) => {
  const effect = EFFECTS[currentEffect];

  previewImage.style.filter = effect.getFilter(value);

  effectLevelValue.value = value;
};

const destroySlider = () => {
  if (sliderElement.noUiSlider) {
    sliderElement.noUiSlider.destroy();
  }
};

const createSlider = (effectName) => {
  const effect = EFFECTS[effectName];

  destroySlider();

  noUiSlider.create(sliderElement, {
    range: {
      min: effect.min,
      max: effect.max
    },
    start: effect.start,
    step: effect.step,
    connect: 'lower'
  });

  sliderElement.noUiSlider.on('update', (values, handle) => {
    updateEffect(Number(values[handle]));
  });
};

const changeEffect = (effectName) => {
  currentEffect = effectName;

  previewImage.className = `effects__preview--${effectName}`;

  if (effectName === 'none') {
    previewImage.style.filter = '';
    effectLevelValue.value = '';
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

function onDocumentKeydown(evt) {
  if (evt.key !== 'Escape' || document.querySelector('body > .error')) {
    return;
  }

  const activeElement = document.activeElement;
  if (activeElement === hashtagsInput || activeElement === commentInput) {
    return;
  }

  evt.preventDefault();
  form.reset();
}

const openForm = () => {
  overlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
  cancelButton.focus();
};

const onFormReset = () => {
  if (uploadController) {
    uploadController.abort();
    uploadController = null;
  }

  submitButton.disabled = false;
  document.removeEventListener('keydown', onDocumentKeydown);
  overlay.classList.add('hidden');
  document.body.classList.remove('modal-open');

  currentScale = SCALE_MAX;
  previewImage.style.transform = '';
  previewImage.src = initialPreviewSrc;
  changeEffect('none');
  effectPreviews.forEach((element, index) => {
    element.style.backgroundImage = initialEffectBackgrounds[index];
  });

  pristine.reset();

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }
  fileInput.focus();
};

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

const onFormSubmit = async (evt) => {
  evt.preventDefault();

  if (uploadController || !pristine.validate()) {
    return;
  }

  const controller = new AbortController();
  uploadController = controller;
  submitButton.disabled = true;

  try {
    await sendPhoto(new FormData(form), controller.signal);
  } catch (error) {
    if (!controller.signal.aborted) {
      showMessage('error');
    }
    return;
  } finally {
    if (uploadController === controller) {
      uploadController = null;
      submitButton.disabled = false;
    }
  }

  if (!controller.signal.aborted) {
    form.reset();
    showMessage('success');
  }
};

const initForm = () => {
  fileInput.addEventListener('change', loadPreview);
  form.addEventListener('reset', onFormReset);
  form.addEventListener('submit', onFormSubmit);
  changeEffect('none');
};

export { initForm };
