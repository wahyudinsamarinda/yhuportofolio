import { calculateSquareCrop } from './portfolioHelpers';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_RAW_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const TARGET_AVATAR_SIZE_PX = 640;
export const TARGET_MAX_WEBP_BYTES = 150 * 1024; // 150 KB

export interface ProcessedImageResult {
  dataUrl: string;
  blob: Blob;
  sizeBytes: number;
  width: number;
  height: number;
  fileName: string;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return 'Format file harus JPG, PNG, atau WebP.';
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    return 'Ukuran foto awal maksimal 5 MB.';
  }
  return null;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    img.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Gagal mengompresi gambar.'));
        else resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca hasil kompresi.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Center-crop to 1:1 square and compress client-side to WebP (<150KB target).
 */
export async function processAvatarImage(
  file: File,
  outputSize = TARGET_AVATAR_SIZE_PX
): Promise<ProcessedImageResult> {
  const error = validateImageFile(file);
  if (error) {
    throw new Error(error);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const crop = calculateSquareCrop(img.naturalWidth, img.naturalHeight);

    const canvas = document.createElement('canvas');
    canvas.width = outputSize;
    canvas.height = outputSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung Canvas 2D.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, crop.sx, crop.sy, crop.size, crop.size, 0, 0, outputSize, outputSize);

    // Iteratively adjust WebP quality to stay under 150 KB target
    let quality = 0.86;
    let blob = await canvasToBlob(canvas, 'image/webp', quality);
    while (blob.size > TARGET_MAX_WEBP_BYTES && quality > 0.45) {
      quality -= 0.08;
      blob = await canvasToBlob(canvas, 'image/webp', quality);
    }

    const dataUrl = await blobToDataUrl(blob);
    const fileName = `avatar-${Date.now()}.webp`;

    return {
      dataUrl,
      blob,
      sizeBytes: blob.size,
      width: outputSize,
      height: outputSize,
      fileName,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Compress project cover image in 16:10 crop to WebP for lightweight storage.
 */
export async function processCoverImage(file: File): Promise<ProcessedImageResult> {
  const error = validateImageFile(file);
  if (error) throw new Error(error);

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const targetW = 960;
    const targetH = 600;
    const targetRatio = targetW / targetH;
    const srcRatio = img.naturalWidth / img.naturalHeight;

    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;

    if (srcRatio > targetRatio) {
      sw = Math.floor(img.naturalHeight * targetRatio);
      sx = Math.floor((img.naturalWidth - sw) / 2);
    } else {
      sh = Math.floor(img.naturalWidth / targetRatio);
      sy = Math.floor((img.naturalHeight - sh) / 2);
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser tidak mendukung Canvas 2D.');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);

    let quality = 0.84;
    let blob = await canvasToBlob(canvas, 'image/webp', quality);
    while (blob.size > 220 * 1024 && quality > 0.48) {
      quality -= 0.08;
      blob = await canvasToBlob(canvas, 'image/webp', quality);
    }

    const dataUrl = await blobToDataUrl(blob);
    return {
      dataUrl,
      blob,
      sizeBytes: blob.size,
      width: targetW,
      height: targetH,
      fileName: `cover-${Date.now()}.webp`,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
