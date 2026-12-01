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
