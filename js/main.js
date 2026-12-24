import { getPhotos } from './api.js';
import { renderPhotos } from './pictures.js';
import { initForm } from './form.js';
import { showLoadError } from './messages.js';

const loadPhotos = async () => {
  try {
    const photos = await getPhotos();
    renderPhotos(photos);
  } catch (error) {
    showLoadError(loadPhotos);
  }
};

initForm();
loadPhotos();
