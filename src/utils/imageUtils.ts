import { StoredImageRecord } from '../types/birthday';

/**
 * Compresses and converts an uploaded image file into a high-quality JPEG/WebP Data URL
 * suitable for persistent IndexedDB storage and standalone HTML export.
 */
export async function processUploadedImage(
  file: File,
  maxDimension = 1600,
  quality = 0.85
): Promise<StoredImageRecord> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, WebP, or GIF).');
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  // Keep animated GIFs or SVGs intact if small, otherwise optimize via canvas
  if (file.type === 'image/gif' && file.size <= 2 * 1024 * 1024) {
    return {
      id: generateId('img'),
      dataUrl: rawDataUrl,
      fileName: file.name,
      mimeType: file.type,
      createdAt: new Date().toISOString(),
      sizeBytes: file.size,
    };
  }

  try {
    const img = await loadImageElement(rawDataUrl);
    const { width, height } = img;
    let targetW = width;
    let targetH = height;

    if (width > maxDimension || height > maxDimension) {
      if (width >= height) {
        targetW = maxDimension;
        targetH = Math.round((height / width) * maxDimension);
      } else {
        targetH = maxDimension;
        targetW = Math.round((width / height) * maxDimension);
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }

    // Fill soft white backdrop for transparent PNGs converted to JPEG
    const outputMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    if (outputMime === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const compressedDataUrl =
      outputMime === 'image/png' && file.size < 900 * 1024
        ? canvas.toDataURL('image/png')
        : canvas.toDataURL('image/jpeg', quality);

    return {
      id: generateId('img'),
      dataUrl: compressedDataUrl,
      fileName: file.name,
      mimeType: outputMime,
      createdAt: new Date().toISOString(),
      sizeBytes: Math.round((compressedDataUrl.length * 3) / 4),
    };
  } catch {
    // Fallback to raw data URL if canvas processing fails
    return {
      id: generateId('img'),
      dataUrl: rawDataUrl,
      fileName: file.name,
      mimeType: file.type,
      createdAt: new Date().toISOString(),
      sizeBytes: file.size,
    };
  }
}

export function generateId(prefix = 'item'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image.'));
    img.src = src;
  });
}

export async function processUploadedAudio(
  file: File
): Promise<{
  id: string;
  dataUrl: string;
  fileName: string;
  mimeType: string;
  createdAt: string;
  sizeBytes: number;
}> {
  if (!file.type.startsWith('audio/')) {
    throw new Error('Please choose a valid audio file (MP3, M4A, WAV, or OGG).');
  }
  const maxBytes = 15 * 1024 * 1024; // 15 MB practical limit for smooth HTML export
  if (file.size > maxBytes) {
    throw new Error(
      'Audio file is larger than 15 MB. Please use a shorter/compressed MP3 or paste a streaming audio URL instead.'
    );
  }
  const dataUrl = await readFileAsDataUrl(file);
  return {
    id: generateId('bgm'),
    dataUrl,
    fileName: file.name,
    mimeType: file.type,
    createdAt: new Date().toISOString(),
    sizeBytes: file.size,
  };
}
