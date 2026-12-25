import { debounce } from './functions.js';
import { renderPhotos } from './pictures.js';

const RANDOM_PHOTO_COUNT = 10;
const RENDER_DELAY = 500;
const ACTIVE_CLASS = 'img-filters__button--active';

const filters = document.querySelector('.img-filters');

const getRandomPhotos = (photos) => {
  const shuffledPhotos = photos.slice();
  const count = Math.min(RANDOM_PHOTO_COUNT, shuffledPhotos.length);

  for (let i = 0; i < count; i++) {
    const randomIndex = i + Math.floor(Math.random() * (shuffledPhotos.length - i));
    [shuffledPhotos[i], shuffledPhotos[randomIndex]] = [shuffledPhotos[randomIndex], shuffledPhotos[i]];
  }

  return shuffledPhotos.slice(0, count);
};

const getFilteredPhotos = (photos, filterId) => {
  switch (filterId) {
    case 'filter-random':
      return getRandomPhotos(photos);
    case 'filter-discussed':
      return photos.slice().sort((firstPhoto, secondPhoto) =>
        secondPhoto.comments.length - firstPhoto.comments.length
      );
    default:
      return photos;
  }
};

const initFilters = (photos) => {
  const updatePhotos = debounce((filterId) => {
    renderPhotos(getFilteredPhotos(photos, filterId));
  }, RENDER_DELAY);

  filters.addEventListener('click', (evt) => {
    const button = evt.target.closest('.img-filters__button');

    if (!button) {
      return;
    }

    const activeButton = filters.querySelector(`.${ACTIVE_CLASS}`);
    activeButton.classList.remove(ACTIVE_CLASS);
    button.classList.add(ACTIVE_CLASS);
    updatePhotos(button.id);
  });

  filters.classList.remove('img-filters--inactive');
};

export { initFilters };
