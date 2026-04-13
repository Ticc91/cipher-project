// apps/bg-eraser/js/main.js

export const CONFIG = {
  API_KEY: 'YOUR_REMOVE_BG_API_KEY', // Replace with your key from remove.bg
  MAX_FILE_SIZE: 10 * 1024 * 1024,   // 10MB in bytes
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
};

/**
 * Validates a File object before sending to the API.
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
