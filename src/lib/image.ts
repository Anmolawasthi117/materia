import imageCompression from 'browser-image-compression';

/** Compress an uploaded swatch into a small WebP data URL for IndexedDB storage. */
export async function compressMaterialImage(file: File): Promise<string> {
  const compressed = await imageCompression(file, {
    maxSizeMB: 0.15,
    maxWidthOrHeight: 1600,
    useWebWorker: true,
    fileType: 'image/webp',
    initialQuality: 0.78,
  });

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(String(reader.result)));
    reader.addEventListener('error', () => reject(reader.error));
    reader.readAsDataURL(compressed);
  });
}
