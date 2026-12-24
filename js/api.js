const BASE_URL = 'https://29.javascript.htmlacademy.pro/kekstagram';

const request = async (url, options) => {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`Ошибка HTTP ${response.status}`);
  }

  return response;
};

const getPhotos = async () => {
  const response = await request(`${BASE_URL}/data`);
  const photos = await response.json();

  if (!Array.isArray(photos)) {
    throw new Error('Сервер не вернул список фотографий');
  }

  return photos;
};

const sendPhoto = (formData, signal) => request(BASE_URL, {
  method: 'POST',
  body: formData,
  signal
});

export { getPhotos, sendPhoto };
