import { randomUUID } from 'node:crypto';

const BUCKET = 'profile-photos';
const PHOTO_REFERENCE_PREFIX = `supabase-storage://${BUCKET}/`;
const SIGNED_URL_EXPIRY_SECONDS = 7 * 24 * 60 * 60;
const STORAGE_REQUEST_TIMEOUT_MS = 10000;
const EXTENSIONS_BY_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function getStorageConfig() {
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !secretKey || secretKey.startsWith('your-')) {
    const error = new Error('Supabase profile photo storage is not configured');
    error.code = 'SUPABASE_STORAGE_NOT_CONFIGURED';
    throw error;
  }

  return { supabaseUrl, secretKey };
}

function storageHeaders(secretKey, extra = {}) {
  return {
    apikey: secretKey,
    authorization: `Bearer ${secretKey}`,
    ...extra,
  };
}

function storageFetch(url, options) {
  return fetch(url, {
    ...options,
    signal: AbortSignal.timeout(STORAGE_REQUEST_TIMEOUT_MS),
  });
}

function storagePathUrl(path) {
  return path.split('/').map(encodeURIComponent).join('/');
}

function photoPathFromReference(reference) {
  return typeof reference === 'string' && reference.startsWith(PHOTO_REFERENCE_PREFIX)
    ? reference.slice(PHOTO_REFERENCE_PREFIX.length)
    : null;
}

async function responseError(response, operation) {
  const detail = await response.text().catch(() => '');
  const error = new Error(`Supabase Storage ${operation} failed (${response.status})${detail ? `: ${detail}` : ''}`);
  error.statusCode = 502;
  return error;
}

export async function uploadProfilePhoto(file, userId) {
  const { supabaseUrl, secretKey } = getStorageConfig();
  const extension = EXTENSIONS_BY_MIME[file.mimetype];
  if (!extension) {
    const error = new Error('Only JPEG, PNG, and WebP images are allowed');
    error.statusCode = 400;
    throw error;
  }

  const path = `${userId}/${randomUUID()}.${extension}`;
  const response = await storageFetch(
    `${supabaseUrl}/storage/v1/object/${BUCKET}/${storagePathUrl(path)}`,
    {
      method: 'POST',
      headers: storageHeaders(secretKey, {
        'content-type': file.mimetype,
        'cache-control': 'max-age=3600',
      }),
      body: file.buffer,
    },
  );

  if (!response.ok) throw await responseError(response, 'upload');
  return `${PHOTO_REFERENCE_PREFIX}${path}`;
}

export async function deleteStoredProfilePhoto(reference) {
  const path = photoPathFromReference(reference);
  if (!path) return;

  const { supabaseUrl, secretKey } = getStorageConfig();
  const response = await storageFetch(`${supabaseUrl}/storage/v1/object/${BUCKET}`, {
    method: 'DELETE',
    headers: storageHeaders(secretKey, { 'content-type': 'application/json' }),
    body: JSON.stringify({ prefixes: [path] }),
  });

  if (!response.ok) throw await responseError(response, 'delete');
}

export async function createSignedPhotoUrls(paths) {
  if (!paths.length) return new Map();

  const { supabaseUrl, secretKey } = getStorageConfig();
  const response = await storageFetch(`${supabaseUrl}/storage/v1/object/sign/${BUCKET}`, {
    method: 'POST',
    headers: storageHeaders(secretKey, { 'content-type': 'application/json' }),
    body: JSON.stringify({ expiresIn: SIGNED_URL_EXPIRY_SECONDS, paths }),
  });

  if (!response.ok) throw await responseError(response, 'URL signing');
  const result = await response.json();
  const urls = new Map();

  for (const signedFile of result) {
    const signedUrl = signedFile.signedURL || signedFile.signedUrl;
    if (signedFile.path && signedUrl) {
      const absoluteUrl = signedUrl.startsWith('http')
        ? signedUrl
        : `${supabaseUrl}/storage/v1${signedUrl.startsWith('/') ? signedUrl : `/${signedUrl}`}`;
      urls.set(signedFile.path, absoluteUrl);
    }
  }

  return urls;
}

export async function resolveProfilePhotoUrls(value) {
  const paths = new Set();
  const collect = (item) => {
    if (item instanceof Date) return;
    if (Array.isArray(item)) {
      item.forEach(collect);
    } else if (item && typeof item === 'object') {
      for (const [key, nested] of Object.entries(item)) {
        if (key === 'profilePhoto') {
          const path = photoPathFromReference(nested);
          if (path) paths.add(path);
        } else if (key === 'additionalPhotos') {
          for (const reference of parseAdditionalPhotos(nested)) {
            const path = photoPathFromReference(reference);
            if (path) paths.add(path);
          }
        } else {
          collect(nested);
        }
      }
    }
  };
  collect(value);

  const signedUrls = await createSignedPhotoUrls([...paths]);
  const replace = (item) => {
    if (Array.isArray(item)) return item.map(replace);
    if (item instanceof Date) return item;
    if (!item || typeof item !== 'object') return item;

    return Object.fromEntries(Object.entries(item).map(([key, nested]) => {
      if (key === 'profilePhoto') {
        const path = photoPathFromReference(nested);
        return [key, (path && signedUrls.get(path)) || nested];
      }
      if (key === 'additionalPhotos') {
        return [key, parseAdditionalPhotos(nested).map((reference) => {
          const path = photoPathFromReference(reference);
          return { reference, url: (path && signedUrls.get(path)) || reference };
        })];
      }
      return [key, replace(nested)];
    }));
  };

  return replace(value);
}

export function isStoredProfilePhoto(reference) {
  return Boolean(photoPathFromReference(reference));
}

export function parseAdditionalPhotos(value) {
  if (Array.isArray(value)) return value.filter((photo) => typeof photo === 'string');
  if (typeof value !== 'string' || !value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((photo) => typeof photo === 'string') : [];
  } catch {
    return [];
  }
}
