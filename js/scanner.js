// js/scanner.js — ZXing JS version

let codeReader = null;

function startScanner(readerElementId, onScanSuccess) {
  const readerElement = document.getElementById(readerElementId);
  if (!readerElement) return;

  // Clear previous content
  readerElement.innerHTML = '';
  readerElement.style.display = 'block';

  // Create a video element that ZXing will feed
  const video = document.createElement('video');
  video.setAttribute('playsinline', 'true'); // required for iOS
  video.setAttribute('muted', 'true');
  video.style.width = '100%';
  video.style.borderRadius = '8px';
  readerElement.appendChild(video);

  // Create the ZXing reader
  codeReader = new ZXing.BrowserMultiFormatReader();

  codeReader
    .decodeFromVideoDevice(null, video, (result, err) => {
      if (result) {
        // Success — stop scanning and pass the barcode
        codeReader.reset();
        readerElement.style.display = 'none';
        onScanSuccess(result.getText());
      }
      // err is fired continuously when no barcode is found; ignore it
    })
    .catch((err) => {
      console.error('ZXing camera error:', err);
      readerElement.style.display = 'none';

      let hint = 'Could not start the camera. ';
      if (err.name === 'NotAllowedError') {
        hint +=
          'Camera permission was denied. Go to Chrome Settings → Site settings → Camera and allow this site.';
      } else if (err.name === 'NotFoundError') {
        hint += 'No camera was found on this device.';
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
  if (codeReader) {
    codeReader.reset();
    codeReader = null;
  }
  const reader = document.getElementById('reader');
  if (reader) {
    reader.innerHTML = '';
    reader.style.display = 'none';
  }
} 