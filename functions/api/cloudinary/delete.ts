import {
  authenticateAuthorizedTeacher,
  getCloudinaryCredentials,
  jsonResponse,
  SAFE_PUBLIC_ID_REGEX,
  signCloudinaryParams,
  type PagesFunctionContext,
} from '../../_lib/cloudinaryAuth';

export const onRequestPost = async (context: PagesFunctionContext) => {
  const authResult = await authenticateAuthorizedTeacher(
    context.request,
    context.env
  );
  if (!authResult.ok) {
    return authResult.response;
  }

  const creds = getCloudinaryCredentials(context.env);
  if (!creds.configured) {
    return jsonResponse(
      {
        code: 'CLOUDINARY_NOT_CONFIGURED',
        missing: creds.missing,
        error: `Cloudinary is not configured on the server (missing: ${creds.missing.join(', ')}).`,
      },
      503
    );
  }

  let body: { publicId?: unknown } = {};
  try {
    const parsed = await context.request.json();
    if (parsed && typeof parsed === 'object') {
      body = parsed as { publicId?: unknown };
    }
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  if (typeof body.publicId !== 'string' || !body.publicId.trim()) {
    return jsonResponse(
      { error: 'A valid Cloudinary publicId is required.' },
      400
    );
  }

  const publicId = body.publicId.trim().replace(/^\/+|\/+$/g, '');
  if (
    !SAFE_PUBLIC_ID_REGEX.test(publicId) ||
    publicId.includes('..') ||
    publicId.includes('//')
  ) {
    return jsonResponse(
      { error: 'Invalid Cloudinary publicId format.' },
      400
    );
  }

  try {
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = await signCloudinaryParams(
      {
        invalidate: true,
        public_id: publicId,
        timestamp,
      },
      creds.apiSecret
    );

    const formData = new FormData();
    formData.append('public_id', publicId);
    formData.append('invalidate', 'true');
    formData.append('api_key', creds.apiKey);
    formData.append('timestamp', String(timestamp));
    formData.append('signature', signature);

    const destroyRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(
        creds.cloudName
      )}/image/destroy`,
      {
        method: 'POST',
        body: formData,
      }
    );

    const payload = (await destroyRes.json().catch(() => ({}))) as {
      result?: string;
      error?: { message?: string };
    };

    if (!destroyRes.ok) {
      return jsonResponse(
        {
          error:
            payload.error?.message || 'Failed to delete asset from Cloudinary.',
        },
        502
      );
    }

    return jsonResponse({
      deleted: payload.result === 'ok' || payload.result === 'not found',
      result: payload.result || 'unknown',
    });
  } catch (err) {
    return jsonResponse(
      {
        error:
          err instanceof Error
            ? err.message
            : 'Failed to delete asset from Cloudinary.',
      },
      502
    );
  }
};

export const onRequest = () => {
  return jsonResponse({ error: 'Method not allowed.' }, 405);
};
