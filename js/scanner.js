// js/scanner.js
let html5QrCode = null;
let isScanning = false;

/**
 * Start the camera scanner.
 * @param {string} readerElementId - The id of the <div> where the camera preview will render.
 * @param {function} onScanSuccess - Callback that receives the decoded barcode text.
 */
function startScanner(readerElementId, onScanSuccess) {
  if (isScanning) return;

  const reader = document.getElementById(readerElementId);
  if (!reader) return;

  html5QrCode = new Html5Qrcode(readerElementId);
  const config = {
    fps: 10,
    qrbox: { width: 250, height: 150 },
    aspectRatio: 1.777,
  };

  html5QrCode
    .start({ facingMode: 'environment' }, config, (decodedText) => {
      html5QrCode
        .stop()
        .then(() => {
          isScanning = false;
          reader.style.display = 'none';
          onScanSuccess(decodedText);
        })
        .catch((err) => console.error('Failed to stop scanner', err));
    })
    .then(() => {
      isScanning = true;
      reader.style.display = 'block';
    })
    .catch((err) => {
      console.error('Unable to start scanner', err);
      showModal({
        title: 'Camera Error',
        message:
          'Could not start the camera. Make sure you are on HTTPS and have granted camera permission for this site.',
        confirmText: 'OK',
        showCancel: false,
      });
    });
}

function stopScanner() {
  if (html5QrCode && isScanning) {
    html5QrCode.stop().then(() => {
      isScanning = false;
      const reader = document.getElementById('reader');
      if (reader) reader.style.display = 'none';
    });
  }
}