// apps/bg-eraser/js/main.js

export const CONFIG = {
  API_KEY: 'YOUR_REMOVE_BG_API_KEY', // Replace with your key from remove.bg
  MAX_FILE_SIZE: 10 * 1024 * 1024,
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
};

// ── Pure helpers (exported for tests) ──────────────────────────────────────

/**
 * Validates a File before sending to the API.
 * Returns { ok: true } or { ok: false, error: string }.
 */
export function validateFile(file) {
  if (!CONFIG.ALLOWED_TYPES.includes(file.type)) {
    return { ok: false, error: 'Only JPG, PNG, and WEBP images are supported.' };
  }
  if (file.size > CONFIG.MAX_FILE_SIZE) {
    return { ok: false, error: 'Image must be under 10MB.' };
  }
  return { ok: true };
}

// ── State ──────────────────────────────────────────────────────────────────

// phase: 'idle' | 'processing' | 'done' | 'error'
let phase        = 'idle';
let originalURL  = null;   // blob URL for the original image
let resultURL    = null;   // blob URL for the result PNG
let errorMessage = null;   // error string shown in error phase

// ── DOM refs ───────────────────────────────────────────────────────────────

const dropZone    = document.getElementById('drop-zone');
const fileInput   = document.getElementById('file-input');
const resultView  = document.getElementById('result-view');
const imgOriginal = document.getElementById('img-original');
const imgResult   = document.getElementById('img-result');
const btnDownload = document.getElementById('btn-download');
const btnAgain    = document.getElementById('btn-again');

// ── Render ─────────────────────────────────────────────────────────────────

function render() {
  dropZone.style.display   = 'none';
  resultView.style.display = 'none';
  dropZone.classList.remove('processing');

  if (phase === 'idle' || phase === 'error') {
    dropZone.style.display = 'block';
    dropZone.innerHTML = `
      <div class="drop-icon">✂️</div>
      <h3>Remove any background</h3>
      <p>Drop an image here, or click to upload</p>
      <p style="margin-top:8px;">JPG, PNG, WEBP · Max 10MB</p>
      ${errorMessage ? `<div class="error-msg">${errorMessage}</div>` : ''}
    `;
    errorMessage = null;
  }

  if (phase === 'processing') {
    dropZone.style.display = 'block';
    dropZone.classList.add('processing');
    dropZone.innerHTML = `
      <div class="spinner"></div>
      <h3>Removing background…</h3>
      <p>This takes a few seconds</p>
    `;
  }

  if (phase === 'done') {
    resultView.style.display = 'flex';
    imgOriginal.src      = originalURL;
    imgResult.src        = resultURL;
    btnDownload.href     = resultURL;
    btnDownload.download = 'result.png';
  }
}

// ── API call ───────────────────────────────────────────────────────────────

async function removeBackground(file) {
  const formData = new FormData();
  formData.append('image_file', file);
  formData.append('size', 'auto');

  const response = await fetch('https://api.remove.bg/v1.0/removebg', {
    method: 'POST',
    headers: { 'X-Api-Key': CONFIG.API_KEY },
    body: formData,
  });

  if (!response.ok) {
    if (response.status === 402) throw new Error('API quota exceeded. Try again tomorrow or switch to the open-source mode.');
    if (response.status === 403) throw new Error('Invalid API key. Update CONFIG.API_KEY in js/main.js.');
    throw new Error(`Couldn't remove background (${response.status}). Please try again.`);
  }

  return response.blob(); // PNG blob with transparent background
}

// ── File handling ──────────────────────────────────────────────────────────

async function handleFile(file) {
  const validation = validateFile(file);
  if (!validation.ok) {
    errorMessage = validation.error;
    phase = 'error';
    render();
    return;
  }

  // Revoke previous blob URLs before creating new ones
  if (originalURL) { URL.revokeObjectURL(originalURL); originalURL = null; }
  if (resultURL)   { URL.revokeObjectURL(resultURL);   resultURL   = null; }

  originalURL = URL.createObjectURL(file);
  phase       = 'processing';
  render();

  try {
    const blob = await removeBackground(file);
    resultURL  = URL.createObjectURL(blob);
    phase      = 'done';
  } catch (err) {
    errorMessage = err.message;
    phase        = 'error';
  }

  render();
}

// ── Event listeners ────────────────────────────────────────────────────────

dropZone.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) handleFile(fileInput.files[0]);
});

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('drag-over');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) handleFile(file);
});

btnAgain.addEventListener('click', () => {
  // Revoke blob URLs before resetting so they are freed immediately
  if (originalURL) { URL.revokeObjectURL(originalURL); originalURL = null; }
  if (resultURL)   { URL.revokeObjectURL(resultURL);   resultURL   = null; }
  phase = 'idle';
  fileInput.value = '';
  render();
});

// ── Init ───────────────────────────────────────────────────────────────────
render();
