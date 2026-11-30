import { auth } from '../lib/firebase';
import { MediaAssetMeta, MediaProvider } from '../types/school';

export interface CloudinarySignaturePayload {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
  publicId?: string;
}

export interface CloudinaryUploadResult {
  secureUrl: string;
  meta: MediaAssetMeta;
}

export function isCloudinaryUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.hostname.endsWith('cloudinary.com') &&
      parsed.pathname.includes('/image/upload/')
    );
  } catch {
    return false;
  }
}

export function isFirebaseStorageUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('gs://')) return true;
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return false;
  }
  try {
    const host = new URL(trimmed).hostname.toLowerCase();
    return (
      host.includes('firebasestorage.googleapis.com') ||
      host.endsWith('.firebasestorage.app') ||
      host === 'storage.googleapis.com'
    );
  } catch {
    return false;
  }
}

export function detectMediaProvider(url: string | undefined | null): MediaProvider {
  if (isCloudinaryUrl(url)) return 'cloudinary';
  if (isFirebaseStorageUrl(url)) return 'firebase';
  return 'legacy';
}

/**
 * Extracts the Cloudinary public_id from an image upload delivery URL.
 * Works whether optional delivery transforms or version segments are present.
 */
export function extractCloudinaryPublicId(url: string | undefined | null): string {
  if (!isCloudinaryUrl(url)) return '';
  try {
    const parsed = new URL(url!.trim());
    const marker = '/image/upload/';
    const idx = parsed.pathname.indexOf(marker);
    if (idx < 0) return '';

    const remainder = parsed.pathname.slice(idx + marker.length);
    const segments = remainder.split('/').filter(Boolean);
    if (segments.length === 0) return '';

    // Skip transformation segments (e.g., f_auto,q_auto or w_1200,c_limit)
    // and optional version segment (v1732251000).
    let startIdx = 0;
    while (startIdx < segments.length - 1) {
      const seg = segments[startIdx];
      if (/^v\d+$/.test(seg)) {
        startIdx += 1;
        break;
      }
      if (seg.includes(',') || /^[a-z]{1,4}_[^/]+$/.test(seg)) {
        startIdx += 1;
        continue;
      }
      break;
    }

    const publicSegments = segments.slice(startIdx);
    if (publicSegments.length === 0) return '';
    const joined = decodeURIComponent(publicSegments.join('/'));
    const lastDot = joined.lastIndexOf('.');
    const lastSlash = joined.lastIndexOf('/');
    if (lastDot > lastSlash) {
      return joined.slice(0, lastDot);
    }
    return joined;
  } catch {
    return '';
  }
}

/**
 * Removes injected transformation parameters so cropping or comparison
 * always inspects the original canonical Cloudinary delivery URL.
 */
export function getRawCloudinaryUrl(url: string): string {
  if (!isCloudinaryUrl(url)) return url;
  try {
    const parsed = new URL(url.trim());
    const marker = '/image/upload/';
    const idx = parsed.pathname.indexOf(marker);
    if (idx < 0) return url;

    const prefix = parsed.pathname.slice(0, idx + marker.length);
    const remainder = parsed.pathname.slice(idx + marker.length);
    const segments = remainder.split('/').filter(Boolean);

    let startIdx = 0;
    while (startIdx < segments.length - 1) {
      const seg = segments[startIdx];
      if (/^v\d+$/.test(seg)) {
        break;
      }
      if (seg.includes(',') || /^[a-z]{1,4}_[^/]+$/.test(seg)) {
        startIdx += 1;
        continue;
      }
      break;
    }

    return `${parsed.origin}${prefix}${segments.slice(startIdx).join('/')}`;
  } catch {
    return url;
  }
}

export interface OptimizeCloudinaryOptions {
  width?: number;
  height?: number;
  crop?: 'limit' | 'fill' | 'fit' | 'scale';
  quality?: 'auto' | 'auto:best' | 'auto:good' | 'auto:eco';
}

/**
 * Optimizes Cloudinary delivery URLs with f_auto, q_auto, and optional responsive resizing.
 * Legacy Firebase Storage URLs, data URLs, and bundled static images are returned unchanged.
 */
export function optimizeCloudinaryUrl(
  url: string | undefined | null,
  options?: OptimizeCloudinaryOptions
): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!isCloudinaryUrl(trimmed)) {
    return trimmed;
  }

  try {
    const raw = getRawCloudinaryUrl(trimmed);
    const parsed = new URL(raw);
    const marker = '/image/upload/';
    const idx = parsed.pathname.indexOf(marker);
    if (idx < 0) return trimmed;

    const transforms: string[] = [
      'f_auto',
      `q_${options?.quality || 'auto'}`,
    ];
    if (options?.width && options.width > 0) {
      transforms.push(`c_${options.crop || 'limit'}`);
      transforms.push(`w_${Math.round(options.width)}`);
    }
    if (options?.height && options.height > 0) {
      transforms.push(`h_${Math.round(options.height)}`);
    }

    const prefix = parsed.pathname.slice(0, idx + marker.length);
    const remainder = parsed.pathname.slice(idx + marker.length);
    return `${parsed.origin}${prefix}${transforms.join(',')}/${remainder}`;
  } catch {
    return trimmed;
  }
}

async function getVerifiedAuthHeaders(
  forceRefresh = false
): Promise<Record<string, string>> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error(
      'Please sign in with your authorized Google account before uploading media.'
    );
  }
  const idToken = await currentUser.getIdToken(forceRefresh);
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${idToken}`,
  };
}

async function fetchApiWithAuthRetry(
  url: string,
  init: Omit<RequestInit, 'headers'>
): Promise<Response> {
  const headers = await getVerifiedAuthHeaders(false);
  const firstRes = await fetch(url, { ...init, headers });
  if (firstRes.status !== 401) {
    return firstRes;
  }

  const freshHeaders = await getVerifiedAuthHeaders(true);
  return fetch(url, { ...init, headers: freshHeaders });
}

async function extractApiErrorMessage(
  response: Response,
  fallbackMessage: string
): Promise<string> {
  const rawText = await response.text().catch(() => '');
  if (rawText) {
    try {
      const parsed = JSON.parse(rawText) as { error?: string };
      if (parsed?.error && typeof parsed.error === 'string') {
        return parsed.error;
      }
    } catch {
      // Non-JSON response (e.g., HTML proxy/502/404 page)
    }
  }
  return `${fallbackMessage} (HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''})`;
}

/**
 * Resizes ultra-high-resolution camera images cleanly before upload
 * while preserving crisp display resolution (default max 1920px).
 */
export async function prepareUploadBlob(
  source: File | Blob | string,
  maxWidth = 1920
): Promise<Blob> {
  if (typeof source === 'string' && source.startsWith('data:')) {
    const res = await fetch(source);
    return await res.blob();
  }

  if (typeof source === 'string') {
    const res = await fetch(source);
    if (!res.ok) {
      throw new Error('Could not read selected image source.');
    }
    return await res.blob();
  }

  // Keep small or non-raster files intact if already within limit
  if (source.size <= 900 * 1024 && source.type !== 'image/heic') {
    return source;
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(source);
    const img = new Image();
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(source);
    };
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(source);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to prepare image for upload.'));
          }
        },
        source.type === 'image/png' ? 'image/png' : 'image/jpeg',
        0.9
      );
    };
    img.src = objectUrl;
  });
}

export async function checkCloudinaryStatus(): Promise<{
  configured: boolean;
  missing?: string[];
  cloudName?: string;
  baseFolder?: string;
}> {
  const res = await fetchApiWithAuthRetry('/api/cloudinary/status', {
    method: 'GET',
  });
  if (!res.ok) {
    return { configured: false };
  }
  return (await res.json()) as {
    configured: boolean;
    missing?: string[];
    cloudName?: string;
    baseFolder?: string;
  };
}

/**
 * Requests a short-lived signed upload token from the backend server
 * and uploads directly to Cloudinary over HTTPS.
 */
export async function uploadImageToCloudinary(
  source: File | Blob | string,
  options?: {
    subFolder?: string;
    publicId?: string;
    maxWidth?: number;
    originalFilename?: string;
  }
): Promise<CloudinaryUploadResult> {
  const sigResponse = await fetchApiWithAuthRetry('/api/cloudinary/signature', {
    method: 'POST',
    body: JSON.stringify({
      subFolder: options?.subFolder,
      publicId: options?.publicId,
    }),
  });

  if (!sigResponse.ok) {
    const message = await extractApiErrorMessage(
      sigResponse,
      'Could not obtain a secure Cloudinary upload signature from the server'
    );
    throw new Error(message);
  }

  const sig = (await sigResponse.json()) as CloudinarySignaturePayload;
  const uploadBlob = await prepareUploadBlob(source, options?.maxWidth ?? 1920);

  const formData = new FormData();
  const fallbackName =
    options?.originalFilename ||
    (source instanceof File ? source.name : 'campus-photo.jpg');
  formData.append('file', uploadBlob, fallbackName);
  formData.append('api_key', sig.apiKey);
  formData.append('timestamp', String(sig.timestamp));
  formData.append('signature', sig.signature);
  formData.append('folder', sig.folder);
  if (sig.publicId) {
    formData.append('public_id', sig.publicId);
  }

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(sig.cloudName)}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!uploadResponse.ok) {
    const cloudErr = (await uploadResponse.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    throw new Error(
      cloudErr.error?.message || 'Cloudinary upload failed. Please try again.'
    );
  }

  const uploaded = (await uploadResponse.json()) as {
    secure_url: string;
    public_id: string;
    asset_id: string;
    width?: number;
    height?: number;
    format?: string;
    bytes?: number;
    folder?: string;
    original_filename?: string;
  };

  return {
    secureUrl: uploaded.secure_url,
    meta: {
      provider: 'cloudinary',
      publicId: uploaded.public_id,
      assetId: uploaded.asset_id,
      secureUrl: uploaded.secure_url,
      width: uploaded.width,
      height: uploaded.height,
      format: uploaded.format,
      bytes: uploaded.bytes,
      folder: uploaded.folder || sig.folder,
      originalFilename: uploaded.original_filename || fallbackName,
    },
  };
}

/**
 * Deletes an unused Cloudinary asset through the authenticated backend endpoint.
 * Legacy Firebase Storage URLs and bundled assets are never touched.
 */
export async function deleteCloudinaryAsset(publicId: string): Promise<boolean> {
  const cleanId = publicId.trim();
  if (!cleanId) return false;

  const res = await fetchApiWithAuthRetry('/api/cloudinary/delete', {
    method: 'POST',
    body: JSON.stringify({ publicId: cleanId }),
  });

  if (!res.ok) {
    const message = await extractApiErrorMessage(
      res,
      'Failed to delete Cloudinary asset'
    );
    throw new Error(message);
  }

  const data = (await res.json()) as { deleted?: boolean };
  return Boolean(data.deleted);
}
