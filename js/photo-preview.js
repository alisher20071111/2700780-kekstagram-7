const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const IMAGE_EXTENSION = /\.(jpe?g|png|webp)$/i;

const isImageFile = (file) =>
  file.type ? IMAGE_TYPES.includes(file.type) : IMAGE_EXTENSION.test(file.name);

const showFileError = (input, message) => {
  input.value = '';
  input.setCustomValidity(message);
  input.reportValidity();
  input.setCustomValidity('');
};

const initPhotoPreview = (fileInput, previewImage, onReady) => {
  const effectPreviews = fileInput.form.querySelectorAll('.effects__preview');
  const initialSource = previewImage.getAttribute('src');
  let previewUrl = null;

  const resetPreview = () => {
    if (!previewUrl) {
      return;
    }

    previewImage.src = initialSource;
    effectPreviews.forEach((element) => {
      element.style.backgroundImage = '';
    });
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  };

  const loadPreview = async () => {
    const file = fileInput.files[0];
    resetPreview();

    if (!file) {
      return;
    }

    if (!isImageFile(file)) {
      showFileError(fileInput, 'Выберите изображение JPG, PNG или WebP');
      return;
    }

    const url = URL.createObjectURL(file);
    previewUrl = url;
    previewImage.src = url;

    try {
      await previewImage.decode();
    } catch (error) {
      if (previewUrl === url) {
        resetPreview();
        showFileError(fileInput, 'Не удалось открыть фотографию. Выберите другой файл');
      }
      return;
    }

    if (previewUrl !== url) {
      return;
    }

    effectPreviews.forEach((element) => {
      element.style.backgroundImage = `url("${url}")`;
    });
    onReady();
  };

  fileInput.addEventListener('change', loadPreview);
  fileInput.form.addEventListener('reset', resetPreview);
};

export { initPhotoPreview };
