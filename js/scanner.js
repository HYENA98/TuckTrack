// js/scanner.js

let html5QrCode = null;
let isScanning = false;

function startScanner(readerElementId, onScanSuccess) {
  if (isScanning) return;

  const reader = document.getElementById(readerElementId);
  if (!reader) return;

  // Clear any previous instance
  if (html5QrCode) {
    html5QrCode.clear();
    html5QrCode = null;
  }

  // Make sure the container is visible BEFORE starting
  reader.style.display = 'block';

  html5QrCode = new Html5Qrcode(readerElementId);

  // Get container width to calculate a proportional scan box
  const containerWidth = reader.clientWidth || 300;
  const boxSize = Math.floor(containerWidth * 0.7); // 70% of width

  const config = {
    fps: 10,
    qrbox: { width: boxSize, height: Math.floor(boxSize * 0.5) }, // wider than tall for 1D barcodes
    aspectRatio: 1, // square stream avoids Android sizing bugs
    disableFlip: false,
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
        .catch((err) => console.error('Stop error:', err));
    })
    .then(() => {
      isScanning = true;
    })
    .catch((err) => {
      console.error('Camera start error:', err.name, err.message);
      isScanning = false;
      reader.style.display = 'none';

      let hint = 'Could not start the camera. ';

      if (err.name === 'NotAllowedError' || err.message?.includes('Permission denied')) {
        hint +=
          'Camera permission was denied. Go to Chrome Settings → Site settings → Camera, find this site, and set it to Allow.';
      } else if (err.name === 'NotFoundError') {
        hint += 'No camera was found on this device.';
      } else if (err.name === 'NotReadableError') {
        hint +=
          'The camera is already in use by another app. Close the camera app and try again.';
      } else if (err.name === 'OverconstrainedError') {
        hint +=
          'The requested camera mode is not supported. Try changing facingMode to "user" temporarily.';
      } else {
        hint += err.message || 'Unknown error.';
      }

      showModal({
        title: 'Camera Error',
        message: hint,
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