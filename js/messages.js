const showLoadError = (retryLoad) => {
  const banner = document.createElement('div');
  const button = document.createElement('button');

  banner.setAttribute('role', 'alert');
  banner.style.cssText = 'background: #922b32; color: white; text-align: center; padding: 16px;';
  banner.textContent = 'Не удалось загрузить фотографии. ';

  button.type = 'button';
  button.textContent = 'Повторить';
  button.style.cssText = 'background: white; color: #242424; padding: 6px 12px; cursor: pointer;';
  button.addEventListener('click', () => {
    banner.remove();
    retryLoad();
  }, { once: true });

  banner.append(button);
  document.body.prepend(banner);
};

const showMessage = (type) => {
  const template = document.querySelector(`#${type}`);
  const message = template.content.firstElementChild.cloneNode(true);
  const inner = message.querySelector(`.${type}__inner`);
  const button = message.querySelector(`.${type}__button`);
  const main = document.querySelector('main');
  const previousElement = document.activeElement;
  const isModalOpen = document.body.classList.contains('modal-open');

  function closeMessage() {
    document.removeEventListener('keydown', onDocumentKeydown);
    message.removeEventListener('click', onMessageClick);
    message.remove();
    main.removeAttribute('inert');
    document.body.classList.toggle('modal-open', isModalOpen);
    previousElement.focus();
  }

  function onDocumentKeydown(evt) {
    if (evt.key === 'Escape') {
      evt.preventDefault();
      closeMessage();
    }
  }

  function onMessageClick(evt) {
    if (button.contains(evt.target) || !inner.contains(evt.target)) {
      closeMessage();
    }
  }

  message.style.zIndex = '3';
  message.setAttribute('role', 'alertdialog');
  message.setAttribute('aria-modal', 'true');
  message.setAttribute('aria-label', message.querySelector(`.${type}__title`).textContent);
  main.setAttribute('inert', '');
  document.body.classList.add('modal-open');
  message.addEventListener('click', onMessageClick);
  document.addEventListener('keydown', onDocumentKeydown);
  document.body.append(message);
  button.focus();
};

export { showLoadError, showMessage };
