import { jsonResponse } from '../_lib/cloudinaryAuth';

export const onRequest = () => {
  return jsonResponse({ error: 'API endpoint not found.' }, 404);
};
