import { LocalizedText, NavItem } from '../types/school';

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: { ta: 'முகப்பு', en: 'Home' }, path: '/' },
  { label: { ta: 'எம்மைப் பற்றி', en: 'About' }, path: '/about' },
  { label: { ta: 'நிர்வாகம்', en: 'Administration' }, path: '/administration' },
  { label: { ta: 'மாணவர்கள்', en: 'Students' }, path: '/students' },
  { label: { ta: 'இணைப்பாடவிதானம்', en: 'Co-Curricular' }, path: '/extra-curricular' },
  { label: { ta: 'புகைப்படத் தொகுப்பு', en: 'Gallery' }, path: '/gallery' },
  { label: { ta: 'அறிவித்தல்கள்', en: 'Notices' }, path: '/notices' },
  { label: { ta: 'தொடர்புகளுக்கு', en: 'Contact' }, path: '/contact' },
];

export const DEFAULT_NAV_LABELS: Record<string, LocalizedText> = PRIMARY_NAV_ITEMS.reduce(
  (acc, item) => {
    acc[item.path] = item.label;
    return acc;
  },
  {} as Record<string, LocalizedText>
);
