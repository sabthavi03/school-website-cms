import { jsonResponse } from '../_lib/cloudinaryAuth';

export const onRequestGet = () => {
  return jsonResponse({ ok: true });
};

export const onRequest = () => {
  return jsonResponse({ error: 'Method not allowed.' }, 405);
};
