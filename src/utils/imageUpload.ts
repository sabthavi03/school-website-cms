import { LocalizedText } from '../types/school';

export function makeSafeId(prefix: string, raw?: string): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  return cleaned ? `${prefix}-${cleaned}-${suffix}` : `${prefix}-${suffix}`;
}

export function makeSlug(input: string, fallbackPrefix = 'item'): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  if (cleaned) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

export function normalizeLocalized(ta: string, en: string): LocalizedText {
  const cleanTa = ta.trim();
  const cleanEn = en.trim();
  return {
    ta: cleanTa || cleanEn,
    en: cleanEn || cleanTa,
  };
}

export async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 1080,
  maxBytes = 160000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas image compression is not supported in this browser.'));
          return;
        }

        const safeLimit = Math.min(maxBytes, 520000);
        let targetWidth = img.width > maxWidth ? maxWidth : img.width;
        let dataUrl = '';

        for (let attempt = 0; attempt < 5; attempt++) {
          const ratio = targetWidth / img.width;
          const width = Math.max(1, Math.round(img.width * ratio));
          const height = Math.max(1, Math.round(img.height * ratio));
          canvas.width = width;
          canvas.height = height;
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          let quality = 0.82;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
          while (dataUrl.length > safeLimit && quality > 0.35) {
            quality -= 0.1;
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }

          if (dataUrl.length <= safeLimit) {
            break;
          }
          targetWidth = Math.max(240, Math.round(targetWidth * 0.72));
        }

        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
