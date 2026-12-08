// js/ui.js

function ensureModalRoot() {
  let root = document.getElementById('modal-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'modal-root';
    document.body.appendChild(root);
  }
  return root;
}

/**
 * Show a modal dialog.
 * @param {Object} options
 * @param {string} options.title
 * @param {string} [options.message]
 * @param {Array<{id:string,label:string,type?:string,value?:string,placeholder?:string}>} [options.fields]
 * @param {string} [options.confirmText]
 * @param {string} [options.cancelText]
 * @param {boolean} [options.showCancel]
 * @returns {Promise<Object|null>} - Field values keyed by id, or null if cancelled.
 */
function showModal(options) {
  return new Promise((resolve) => {
    const root = ensureModalRoot();
    root.innerHTML = '';

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const modal = document.createElement('div');
    modal.className = 'modal';

    const title = document.createElement('h3');
    title.textContent = options.title || '';
    modal.appendChild(title);

    if (options.message) {
      const msg = document.createElement('p');
      msg.textContent = options.message;
      modal.appendChild(msg);
    }

    const fields = options.fields || [];
    const inputs = {};

    fields.forEach((field) => {
      const label = document.createElement('label');
      label.textContent = field.label;
      label.className = 'modal-label';
      modal.appendChild(label);

      const input = document.createElement('input');
      input.type = field.type || 'text';
      input.value = field.value ?? '';
      input.placeholder = field.placeholder || '';
      input.className = 'modal-input';
      if (field.type === 'number') {
        input.inputMode = 'decimal';
      }
      modal.appendChild(input);
      inputs[field.id] = input;
    });

    const btnRow = document.createElement('div');
    btnRow.className = 'modal-buttons';

    if (options.showCancel !== false) {
      const cancelBtn = document.createElement('button');
      cancelBtn.textContent = options.cancelText || 'Cancel';
      cancelBtn.className = 'btn btn-outline';
      cancelBtn.addEventListener('click', () => {
        cleanup();
        resolve(null);
      });
      btnRow.appendChild(cancelBtn);
    }

    const okBtn = document.createElement('button');
    okBtn.textContent = options.confirmText || 'OK';
    okBtn.className = 'btn btn-primary';
    okBtn.addEventListener('click', () => {
      const result = {};
      fields.forEach((field) => {
        result[field.id] = inputs[field.id].value.trim();
      });
      cleanup();
      resolve(result);
    });
    btnRow.appendChild(okBtn);

    modal.appendChild(btnRow);
    overlay.appendChild(modal);
    root.appendChild(overlay);

    const firstField = fields[0];
    if (firstField && inputs[firstField.id]) {
      setTimeout(() => inputs[firstField.id].focus(), 50);
    }

    function cleanup() {
      root.innerHTML = '';
    }
  });
}