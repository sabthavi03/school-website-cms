import {
  authenticateAuthorizedTeacher,
  getCloudinaryCredentials,
  jsonResponse,
  SAFE_PUBLIC_ID_REGEX,
  sanitizeSubFolder,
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

  try {
    const creds = getCloudinaryCredentials(context.env);
    if (!creds.configured) {
      return jsonResponse(
        {
          code: 'CLOUDINARY_NOT_CONFIGURED',
          missing: creds.missing,
          error: `Cloudinary server secrets missing (${creds.missing.join(', ')}). Please add them in Cloudflare Pages Settings -> Variables and Secrets.`,
        },
        503
      );
    }

    let body: { subFolder?: unknown; publicId?: unknown } = {};
    const rawBody = await context.request.text();
    if (rawBody.trim()) {
      try {
        const parsed = JSON.parse(rawBody);
        if (parsed && typeof parsed === 'object') {
          body = parsed as { subFolder?: unknown; publicId?: unknown };
        }
      } catch {
        return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
      }
    }

    const folder = sanitizeSubFolder(body.subFolder, creds.baseFolder);
    const timestamp = Math.floor(Date.now() / 1000);

    const paramsToSign: Record<string, string | number> = {
      folder,
      timestamp,
    };

    let cleanPublicId: string | undefined;
    if (typeof body.publicId === 'string' && body.publicId.trim()) {
      const candidate = body.publicId.trim().replace(/^\/+|\/+$/g, '');
      if (
        SAFE_PUBLIC_ID_REGEX.test(candidate) &&
        !candidate.includes('..') &&
        !candidate.includes('//')
      ) {
        cleanPublicId = candidate;
        paramsToSign.public_id = candidate;
      }
    }

    const signature = await signCloudinaryParams(paramsToSign, creds.apiSecret);

    return jsonResponse({
      signature,
      timestamp,
      apiKey: creds.apiKey,
      cloudName: creds.cloudName,
      folder,
      publicId: cleanPublicId,
    });
  } catch (err) {
    return jsonResponse(
      {
        error:
          err instanceof Error
            ? `Failed to generate Cloudinary signature: ${err.message}`
            : 'Failed to generate Cloudinary signature on server.',
      },
      500
    );
  }
};

export const onRequest = () => {
  return jsonResponse({ error: 'Method not allowed.' }, 405);
};
