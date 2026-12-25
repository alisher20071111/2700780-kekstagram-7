import { getPhotos } from './api.js';
import { renderPhotos } from './pictures.js';
import { initFilters } from './filters.js';
import { initForm } from './form.js';
import { showLoadError } from './messages.js';

const loadPhotos = async () => {
  try {
    const photos = await getPhotos();
    renderPhotos(photos);
    initFilters(photos);
  } catch (error) {
    showLoadError(loadPhotos);
  }
};

initForm();
loadPhotos();
