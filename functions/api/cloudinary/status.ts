import {
  authenticateAuthorizedTeacher,
  getCloudinaryCredentials,
  jsonResponse,
  type PagesFunctionContext,
} from '../../_lib/cloudinaryAuth';

export const onRequestGet = async (context: PagesFunctionContext) => {
  const authResult = await authenticateAuthorizedTeacher(
    context.request,
    context.env
  );
  if (!authResult.ok) {
    return authResult.response;
  }

  const creds = getCloudinaryCredentials(context.env);
  return jsonResponse({
    configured: creds.configured,
    missing: creds.configured ? undefined : creds.missing,
    cloudName: creds.configured ? creds.cloudName : undefined,
    baseFolder: creds.baseFolder,
  });
};

export const onRequest = () => {
  return jsonResponse({ error: 'Method not allowed.' }, 405);
};
