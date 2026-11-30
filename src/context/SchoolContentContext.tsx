import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  COLLEGE_ANTHEM,
  CLUBS_LIST,
  DEFAULT_IMPACT_CARDS,
  DEFAULT_STUDENT_CONDUCT_RULES,
  GCE_AL_PASS_RATES,
  GCE_OL_PASS_RATES,
  HISTORY_INTRO,
  HISTORY_MILESTONES,
  PREFECTS_2026,
  SCHOOL_QUALITY_INDICATORS,
  SPORTS_ACHIEVEMENTS_2026,
  SPORTS_COACH_INFO,
  STUDENT_CODE_OF_CONDUCT_NOTE,
  STUDENT_PARLIAMENT_EXECUTIVE,
} from '../data/academicsAndLife';
import {
  CURRENT_PRINCIPAL,
  CURRENT_PRINCIPAL_NAME,
  DEPUTY_PRINCIPALS,
  NON_ACADEMIC_STAFF,
  PAST_PRINCIPALS,
  PRINCIPAL_MESSAGE_PARAGRAPHS,
  PRINCIPAL_PORTRAIT,
  STAFF_GROUP_PHOTO,
  TEACHING_STAFF,
} from '../data/administration';
import { GALLERY_ALBUMS } from '../data/gallery';
import { DEFAULT_NAV_LABELS, PRIMARY_NAV_ITEMS } from '../data/navigation';
import { NOTICES } from '../data/notices';
import {
  CAMPUS_SLIDES,
  DEFAULT_PAGE_BANNERS,
  PAGE_BANNER_KEYS,
  SCHOOL_INFO,
  SCHOOL_STATS,
} from '../data/schoolInfo';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isFirebaseConfigured,
} from '../lib/firebase';
import {
  AuthorizedTeacher,
  ClubInfo,
  DeputyPrincipal,
  GalleryAlbum,
  HistoryMilestone,
  LocalizedText,
  MediaAssetMeta,
  MediaAssetRecord,
  NoticeItem,
  PageBannerItem,
  PageBannerKey,
  ParliamentMember,
  PastPrincipal,
  PhotoItem,
  PrefectRow,
  SiteSettings,
  SlidePhoto,
  SportsAchievement,
  StaffMember,
} from '../types/school';
import { getDefaultClubCover, resolveCampusImageSrc } from '../utils/campusAssets';
import {
  deleteCloudinaryAsset,
  extractCloudinaryPublicId,
  getRawCloudinaryUrl,
  isCloudinaryUrl,
} from '../utils/cloudinary';
import { makeSafeId, makeSlug } from '../utils/imageUpload';

export const OWNER_ADMIN_EMAIL = (
  import.meta.env.VITE_OWNER_ADMIN_EMAIL || 'admin@example.com'
)
  .trim()
  .toLowerCase();
const HOME_PRINCIPAL_BANNER_ID = 'home-principal-headshot';

function cleanTamilSubtitle(val: string | undefined, year: string): string {
  const raw = (val || '').replace(/\s*\|\s*Kondavil Hindu College\s*/gi, '').trim();
  return raw || `நிறுவப்பட்டது ${year}`;
}

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  nameTa: SCHOOL_INFO.nameTa,
  nameEn: SCHOOL_INFO.nameEn,
  establishedYear: SCHOOL_INFO.establishedYear,
  establishedSubtitle: SCHOOL_INFO.establishedSubtitle,
  founder: SCHOOL_INFO.founder,
  motto: SCHOOL_INFO.motto,
  mottoPlain: SCHOOL_INFO.mottoPlain,
  portalBadge: SCHOOL_INFO.portalBadge,
  heroImage: SCHOOL_INFO.heroImage,
  heroImageAlt: SCHOOL_INFO.heroImageAlt,
  heroDescription: SCHOOL_INFO.heroDescription,
  heroPrimaryCtaLabel: SCHOOL_INFO.heroPrimaryCtaLabel,
  heroSecondaryCtaLabel: SCHOOL_INFO.heroSecondaryCtaLabel,
  missionTitle: SCHOOL_INFO.missionTitle,
  missionStatement: SCHOOL_INFO.missionStatement,
  visionTitle: SCHOOL_INFO.visionTitle,
  visionStatement: SCHOOL_INFO.visionStatement,
  welcomeHeading: SCHOOL_INFO.welcomeHeading,
  welcomeBody: SCHOOL_INFO.welcomeBody,
  recentNoticesEyebrow: SCHOOL_INFO.recentNoticesEyebrow,
  recentNoticesTitle: SCHOOL_INFO.recentNoticesTitle,
  principalMessageHeading: SCHOOL_INFO.principalMessageHeading,
  principalMessageQuote: SCHOOL_INFO.principalMessageQuote,
  principalMessageCite: SCHOOL_INFO.principalMessageCite,
  principalPortrait: PRINCIPAL_PORTRAIT,
  staffGroupPhoto: STAFF_GROUP_PHOTO,
  staffGroupCaption: SCHOOL_INFO.staffGroupCaption,
  principalName: CURRENT_PRINCIPAL_NAME,
  principalRole: CURRENT_PRINCIPAL.role ?? { ta: 'அதிபர்', en: 'Principal' },
  principalQualifications: CURRENT_PRINCIPAL.qualifications,
  principalParagraphs: PRINCIPAL_MESSAGE_PARAGRAPHS,
  phone: SCHOOL_INFO.phone,
  email: SCHOOL_INFO.email,
  facebookUrl: SCHOOL_INFO.facebookUrl,
  locationShort: SCHOOL_INFO.locationShort,
  locationFull: SCHOOL_INFO.locationFull,
  officeHours: SCHOOL_INFO.officeHours,
  mapsQuery: SCHOOL_INFO.mapsQuery,
  contactIntro: SCHOOL_INFO.contactIntro,
  footerTagline: SCHOOL_INFO.footerTagline,
  copyright: SCHOOL_INFO.copyright,
  logoSrc: SCHOOL_INFO.logoSrc,
  stats: SCHOOL_STATS,
  historyIntro: HISTORY_INTRO,
  collegeAnthem: COLLEGE_ANTHEM,
  studentCodeTitle: SCHOOL_INFO.studentCodeTitle,
  studentCodeNote: STUDENT_CODE_OF_CONDUCT_NOTE,
  sportsCoachInfo: SPORTS_COACH_INFO,
  navLabels: DEFAULT_NAV_LABELS,
  impactEyebrow: { ta: 'கல்விச் சமூகம் & தரம்', en: 'By the Numbers' },
  impactTitle: { ta: 'எமது கல்லூரியின் பலமும் வளர்ச்சியும்', en: 'Strength & Standing at a Glance' },
  impactCards: DEFAULT_IMPACT_CARDS,
  bentoEyebrow: { ta: 'கல்வி அடைவு & தர மதிப்பீடு', en: 'Academic Outcomes & Quality Assurance' },
  bentoTitle: {
    ta: 'க.பொ.த (உ/த), (சா/த) சித்தி வீதங்கள் & பண்புத்தரச் சுட்டி',
    en: '5-Year Examination Pass Rates & 3-Year Quality Indicators',
  },
  bentoSubtitle: {
    ta: 'கடந்த 5 ஆண்டுகால தேசிய பரீட்சை முன்னேற்றமும் கடந்த 3 ஆண்டுகால பாடசாலை பண்புத்தர மதிப்பீட்டுத் தரவுகளும்.',
    en: 'Five-year progression across G.C.E. A/L and O/L (A/L Entry) examinations alongside three-year School Quality Indicator scores.',
  },
  alCardTitle: { ta: 'உயர்தரப் பரீட்சை சித்தி வீதம்', en: 'G.C.E. Advanced Level Pass Rate' },
  olCardTitle: {
    ta: 'உயர்தரப் பிரிவிற்குத் தகுதி பெற்றோர் (O/L)',
    en: 'G.C.E. O/L — Qualified for A/L Entry',
  },
  olCardNote: {
    ta: 'க.பொ.த சாதாரண தரப் பரீட்சையில் உயர்தரப் பிரிவிற்குத் தகுதி பெற்ற மாணவர்களின் 5 ஆண்டு சதவீதம்.',
    en: 'Percentage of G.C.E. O/L candidates qualified for G.C.E. Advanced Level (A/L) entry over 5 years.',
  },
  qualityCardTitle: { ta: 'கடந்த 3 ஆண்டுகால பண்புத்தரச் சுட்டிகள்', en: 'Last 3 Years School Quality Indicators' },
  alPassRates: GCE_AL_PASS_RATES,
  olPassRates: GCE_OL_PASS_RATES,
  qualityIndicators: SCHOOL_QUALITY_INDICATORS,
  topBarStaffLabel: { ta: 'ஆசிரியர் தளம்', en: 'Staff Portal' },
  searchPlaceholder: { ta: 'தேடுக...', en: 'Search...' },
  welcomeEyebrow: { ta: 'வரவேற்பு', en: 'Welcome' },
  welcomeCtaLabel: { ta: 'மேலும் அறிய', en: 'About the College' },
  mottoLabel: { ta: 'மகுட வாசகம்', en: 'College Motto' },
  viewAllNoticesLabel: { ta: 'அனைத்து அறிவித்தல்களும்', en: 'View All Notices' },
  footerContactHeading: { ta: 'தொடர்புகளுக்கு', en: 'Contact Details' },
  aboutHistoryHeading: { ta: 'எமது வரலாறு', en: 'Our History' },
  aboutMilestonesHeading: { ta: 'வரலாற்று மைல்கற்கள்', en: 'Historical Milestones' },
  aboutAtAGlanceHeading: { ta: 'சுருக்க விபரம்', en: 'At a Glance' },
  aboutVisionEyebrow: { ta: 'தொலைநோக்கு', en: 'Vision' },
  aboutMissionEyebrow: { ta: 'பணிக்கூற்று', en: 'Mission' },
  aboutMottoEyebrow: { ta: 'கல்லூரி மகுடவாசகம்', en: 'College Motto' },
  aboutAnthemEyebrow: { ta: 'பாரம்பரிய கீதம்', en: 'College Song' },
  aboutAnthemHeading: { ta: 'கல்லூரிக் கீதம்', en: 'College Anthem' },
  principalDeskEyebrow: { ta: 'அதிபரின் செய்தி', en: 'Principal’s Message' },
  deputiesHeading: { ta: 'பிரதி அதிபர்கள் / உதவி அதிபர்கள்', en: 'Deputy & Assistant Principals' },
  pastPrincipalsHeading: { ta: 'முன்னாள் அதிபர்கள் (1878 – இன்று வரை)', en: 'Past Principals (1878 – Present)' },
  teachingStaffHeading: { ta: 'ஆசிரியர் குழாம்', en: 'Teaching Faculty' },
  nonAcademicHeading: { ta: 'கல்விசாரா ஊழியர்கள்', en: 'Non-Academic Staff' },
  clubsHeading: { ta: 'கழகங்கள், மன்றங்கள், சங்கங்கள்', en: 'Societies, Clubs & Guilds' },
  parliamentEyebrow: { ta: 'மாணவர் தலைமைத்துவம்', en: 'Student Governance' },
  parliamentHeading: { ta: 'மாணவர் பாராளுமன்றம்', en: 'Student Parliament' },
  parliamentBoardLabel: { ta: 'நிறைவேற்று சபை', en: 'Executive Advisory Board' },
  sportsHeading: { ta: 'விளையாட்டுத்துறை சாதனைகள்', en: 'Sports & Athletics' },
  contactSectionHeading: { ta: 'பொதுத் தொடர்புத் தகவல்', en: 'General Contact Information' },
  studentConductRules: DEFAULT_STUDENT_CONDUCT_RULES,
};

const DEFAULT_SLIDES: SlidePhoto[] = CAMPUS_SLIDES.map((s, idx) => ({
  ...s,
  order: idx,
}));

const DEFAULT_NOTICES: NoticeItem[] = NOTICES.map((n, idx) => ({
  ...n,
  docId: `notice-${n.id}`,
  order: idx,
}));

const DEFAULT_ALBUMS: GalleryAlbum[] = GALLERY_ALBUMS.map((a, idx) => ({
  ...a,
  docId: `album-${a.id}`,
  order: idx,
}));

const DEFAULT_TEACHING_STAFF: StaffMember[] = TEACHING_STAFF.map((s, idx) => ({
  ...s,
  id: `teach-${idx}`,
  category: 'teaching',
  order: idx,
}));

const DEFAULT_NON_ACADEMIC_STAFF: StaffMember[] = NON_ACADEMIC_STAFF.map((s, idx) => ({
  ...s,
  id: `nonacad-${idx}`,
  category: 'non-academic',
  order: idx,
}));

const DEFAULT_DEPUTY_PRINCIPALS: DeputyPrincipal[] = DEPUTY_PRINCIPALS.map((d, idx) => ({
  ...d,
  id: `deputy-${idx}`,
  order: idx,
}));

const DEFAULT_PAST_PRINCIPALS: PastPrincipal[] = PAST_PRINCIPALS.map((p, idx) => ({
  ...p,
  id: `past-${idx}`,
  order: idx,
}));

const DEFAULT_MILESTONES: HistoryMilestone[] = HISTORY_MILESTONES.map((m, idx) => ({
  ...m,
  id: `ms-${m.year}-${idx}`,
  order: idx,
}));

const DEFAULT_PREFECTS: PrefectRow[] = PREFECTS_2026.map((p, idx) => ({
  ...p,
  id: `prefect-${idx}`,
  order: idx,
}));

const DEFAULT_CLUBS: ClubInfo[] = CLUBS_LIST.map((c, idx) => ({
  ...c,
  id: `club-${idx}`,
  coverSrc: c.coverSrc || getDefaultClubCover(idx),
  order: idx,
}));

const DEFAULT_PARLIAMENT: ParliamentMember[] = STUDENT_PARLIAMENT_EXECUTIVE.map((title, idx) => ({
  id: `parl-${idx}`,
  title,
  order: idx,
}));

const DEFAULT_SPORTS: SportsAchievement[] = SPORTS_ACHIEVEMENTS_2026.map((s, idx) => ({
  ...s,
  id: `sport-${idx}`,
  order: idx,
}));

const utf8Encoder = new TextEncoder();
const utf8Decoder = new TextDecoder();

function truncateUtf8(val: string | undefined | null, maxBytes: number): string {
  const str = val ?? '';
  if (!str) return '';
  const encoded = utf8Encoder.encode(str);
  if (encoded.length <= maxBytes) return str;
  let end = maxBytes;
  // Back off from any UTF-8 continuation byte (10xxxxxx) to avoid splitting a multi-byte character
  while (end > 0 && (encoded[end] & 0xc0) === 0x80) {
    end -= 1;
  }
  return utf8Decoder.decode(encoded.subarray(0, end));
}

function asString(val: unknown): string {
  if (typeof val === 'string') return val;
  if (val === null || val === undefined) return '';
  return String(val);
}

function toFiniteNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : fallback;
  }
  if (typeof val === 'string') {
    const cleaned = val.replace(/,/g, '').trim();
    if (!cleaned) return fallback;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function toBoundedNumber(
  val: unknown,
  min: number,
  max: number,
  decimals = 1,
  fallback = 0
): number {
  const num = toFiniteNumber(val, fallback);
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(num * factor) / factor;
  return Math.max(min, Math.min(max, rounded));
}

function sanitizeFirestoreId(
  rawId: string | number | undefined | null,
  prefix: string,
  hint?: string
): string {
  const trimmed = rawId == null ? '' : String(rawId).trim();
  if (/^[a-zA-Z0-9_-]{1,128}$/.test(trimmed)) {
    return trimmed;
  }
  if (trimmed) {
    const normalized = trimmed
      .replace(/[^a-zA-Z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 128);
    if (/^[a-zA-Z0-9_-]{1,128}$/.test(normalized)) {
      return normalized;
    }
  }
  return makeSafeId(prefix, hint);
}

function sanitizeSlugId(rawSlug: string | undefined | null, prefix: string, hint?: string): string {
  const trimmed = rawSlug == null ? '' : String(rawSlug).trim();
  if (/^[a-zA-Z0-9_-]{1,128}$/.test(trimmed)) {
    return trimmed;
  }
  return makeSlug(hint || trimmed || prefix, prefix);
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) {
      // Preserve Firestore FieldValue sentinels (e.g. serverTimestamp()) untouched
      return value;
    }
    const cleaned: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      if (val !== undefined) {
        cleaned[key] = stripUndefined(val);
      }
    }
    return cleaned as T;
  }
  return value;
}

function cleanLocalized(val: LocalizedText | undefined | null, maxLen = 10000): LocalizedText {
  const ta = truncateUtf8(asString(val?.ta), maxLen);
  const en = truncateUtf8(asString(val?.en), maxLen);
  return { ta: ta || en, en: en || ta };
}

function serializeNavLabels(navLabels: Record<string, LocalizedText> | undefined): Record<string, LocalizedText> {
  const result: Record<string, LocalizedText> = {};
  PRIMARY_NAV_ITEMS.forEach((item) => {
    const val = navLabels?.[item.path] || item.label;
    result[item.path] = cleanLocalized(val, 120);
  });
  return result;
}

function requireValidImageSrc(
  src: string | undefined | null,
  fallbackSrc = '',
  maxLen = 600000
): string {
  const cleaned = asString(src).trim() || fallbackSrc;
  if (!cleaned) {
    throw new Error('Please choose or upload a picture before saving.');
  }
  if (utf8Encoder.encode(cleaned).length > maxLen) {
    throw new Error(
      'This image or link is too large to save. Please upload a smaller image or use a shorter image URL.'
    );
  }
  return cleaned;
}

function sanitizeMediaMeta(
  meta: MediaAssetMeta | undefined | null,
  src: string
): MediaAssetMeta | undefined {
  const trimmedSrc = asString(src).trim();
  if (!trimmedSrc) return undefined;

  if (
    meta &&
    meta.secureUrl &&
    isCloudinaryUrl(trimmedSrc) &&
    getRawCloudinaryUrl(meta.secureUrl) === getRawCloudinaryUrl(trimmedSrc)
  ) {
    const clean: MediaAssetMeta = {
      provider: meta.provider === 'firebase' || meta.provider === 'legacy' ? meta.provider : 'cloudinary',
      publicId: truncateUtf8(meta.publicId || extractCloudinaryPublicId(trimmedSrc) || 'asset', 300),
      assetId: truncateUtf8(meta.assetId || meta.publicId || 'asset', 200),
      secureUrl: truncateUtf8(trimmedSrc, 2000),
    };
    if (typeof meta.width === 'number' && Number.isFinite(meta.width) && meta.width >= 0) {
      clean.width = Math.min(20000, Math.round(meta.width));
    }
    if (typeof meta.height === 'number' && Number.isFinite(meta.height) && meta.height >= 0) {
      clean.height = Math.min(20000, Math.round(meta.height));
    }
    if (typeof meta.format === 'string' && meta.format.trim()) {
      clean.format = truncateUtf8(meta.format.trim(), 40);
    }
    if (typeof meta.bytes === 'number' && Number.isFinite(meta.bytes) && meta.bytes >= 0) {
      clean.bytes = Math.min(104857600, Math.round(meta.bytes));
    }
    if (typeof meta.folder === 'string' && meta.folder.trim()) {
      clean.folder = truncateUtf8(meta.folder.trim(), 300);
    }
    if (typeof meta.originalFilename === 'string' && meta.originalFilename.trim()) {
      clean.originalFilename = truncateUtf8(meta.originalFilename.trim(), 300);
    }
    return clean;
  }

  if (isCloudinaryUrl(trimmedSrc)) {
    const extractedId = extractCloudinaryPublicId(trimmedSrc) || 'cloudinary-asset';
    return {
      provider: 'cloudinary',
      publicId: truncateUtf8(extractedId, 300),
      assetId: truncateUtf8(extractedId, 200),
      secureUrl: truncateUtf8(trimmedSrc, 2000),
    };
  }

  return undefined;
}

function makeMediaAssetDocId(publicId: string): string {
  const sanitized = publicId.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/^_+|_+$/g, '') || 'asset';
  if (sanitized.length <= 120) {
    return `cld_${sanitized}`;
  }
  let hash = 0;
  for (let i = 0; i < publicId.length; i++) {
    hash = (hash * 31 + publicId.charCodeAt(i)) >>> 0;
  }
  return `cld_${sanitized.slice(0, 108)}_${hash.toString(36)}`;
}

function requireVerifiedCmsEmail(): string {
  const current = auth.currentUser;
  if (!current || !current.email || !current.emailVerified) {
    throw new Error(
      'Your sign-in session is missing or email is unverified. Please sign in again with an authorized Google account.'
    );
  }
  return current.email.trim().toLowerCase();
}

async function ensureOwnerAdminBootstrapped(actorEmail: string): Promise<void> {
  try {
    const ref = doc(db, 'authorizedTeachers', OWNER_ADMIN_EMAIL);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        email: OWNER_ADMIN_EMAIL,
        name: 'School Website Administrator',
        addedBy: truncateUtf8(actorEmail.trim().toLowerCase(), 200) || OWNER_ADMIN_EMAIL,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    console.warn('Could not bootstrap owner admin record in authorizedTeachers:', err);
  }
}

function serializeSiteSettingsPartition(
  partition: SiteSettingsPartitionKey,
  settings: SiteSettings,
  updatedByEmail: string
): Record<string, unknown> {
  const updatedBy = truncateUtf8(updatedByEmail.trim().toLowerCase(), 200);
  const updatedAt = serverTimestamp();

  switch (partition) {
    case 'contact':
      return stripUndefined({
        phone: truncateUtf8(asString(settings.phone), 80),
        email: truncateUtf8(asString(settings.email), 160),
        facebookUrl: truncateUtf8(asString(settings.facebookUrl).trim(), 500),
        locationShort: cleanLocalized(settings.locationShort, 300),
        locationFull: cleanLocalized(settings.locationFull, 500),
        officeHours: cleanLocalized(settings.officeHours, 300),
        mapsQuery: truncateUtf8(asString(settings.mapsQuery), 300),
        contactIntro: cleanLocalized(settings.contactIntro, 2000),
        footerTagline: cleanLocalized(settings.footerTagline, 600),
        copyright: cleanLocalized(settings.copyright, 400),
        updatedBy,
        updatedAt,
      });
    case 'principal': {
      const portraitSrc = requireValidImageSrc(settings.principalPortrait, PRINCIPAL_PORTRAIT, 600000);
      const groupSrc = requireValidImageSrc(settings.staffGroupPhoto, STAFF_GROUP_PHOTO, 600000);
      const principalPortraitMedia = sanitizeMediaMeta(settings.principalPortraitMedia, portraitSrc);
      const staffGroupPhotoMedia = sanitizeMediaMeta(settings.staffGroupPhotoMedia, groupSrc);
      return stripUndefined({
        principalMessageHeading: cleanLocalized(settings.principalMessageHeading, 300),
        principalMessageQuote: cleanLocalized(settings.principalMessageQuote, 2000),
        principalMessageCite: cleanLocalized(settings.principalMessageCite, 300),
        principalPortrait: portraitSrc,
        ...(principalPortraitMedia ? { principalPortraitMedia } : {}),
        staffGroupPhoto: groupSrc,
        ...(staffGroupPhotoMedia ? { staffGroupPhotoMedia } : {}),
        staffGroupCaption: cleanLocalized(settings.staffGroupCaption, 400),
        principalName: cleanLocalized(settings.principalName, 200),
        principalRole: cleanLocalized(settings.principalRole, 200),
        principalQualifications: truncateUtf8(asString(settings.principalQualifications), 300),
        principalParagraphs: (Array.isArray(settings.principalParagraphs)
          ? settings.principalParagraphs
          : []
        )
          .slice(0, 10)
          .map((p) => cleanLocalized(p, 4000)),
        updatedBy,
        updatedAt,
      });
    }
    case 'editorial':
      return stripUndefined({
        missionTitle: cleanLocalized(settings.missionTitle, 200),
        missionStatement: cleanLocalized(settings.missionStatement, 4000),
        visionTitle: cleanLocalized(settings.visionTitle, 200),
        visionStatement: cleanLocalized(settings.visionStatement, 2000),
        welcomeHeading: cleanLocalized(settings.welcomeHeading, 300),
        welcomeBody: cleanLocalized(settings.welcomeBody, 4000),
        recentNoticesEyebrow: cleanLocalized(settings.recentNoticesEyebrow, 200),
        recentNoticesTitle: cleanLocalized(settings.recentNoticesTitle, 300),
        historyIntro: (Array.isArray(settings.historyIntro) ? settings.historyIntro : [])
          .slice(0, 8)
          .map((p) => cleanLocalized(p, 4000)),
        collegeAnthem: (Array.isArray(settings.collegeAnthem) ? settings.collegeAnthem : [])
          .slice(0, 10)
          .map((sec) => ({
            title: cleanLocalized(sec?.title, 200),
            lines: (Array.isArray(sec?.lines) ? sec.lines : []).slice(0, 30).map((l) => ({
              ta: truncateUtf8(asString(l?.ta), 500),
              en: truncateUtf8(asString(l?.en), 500),
            })),
          })),
        studentCodeTitle: cleanLocalized(settings.studentCodeTitle, 300),
        studentCodeNote: cleanLocalized(settings.studentCodeNote, 3000),
        sportsCoachInfo: cleanLocalized(settings.sportsCoachInfo, 500),
        updatedBy,
        updatedAt,
      });
    case 'navigation':
      return stripUndefined({
        navLabels: serializeNavLabels(settings.navLabels),
        updatedBy,
        updatedAt,
      });
    case 'main': {
      const logoSrc = requireValidImageSrc(settings.logoSrc, SCHOOL_INFO.logoSrc, 250000);
      const heroImage = requireValidImageSrc(settings.heroImage, SCHOOL_INFO.heroImage, 600000);
      const logoMedia = sanitizeMediaMeta(settings.logoMedia, logoSrc);
      const heroImageMedia = sanitizeMediaMeta(settings.heroImageMedia, heroImage);
      return stripUndefined({
        nameTa: truncateUtf8(asString(settings.nameTa), 300),
        nameEn: truncateUtf8(asString(settings.nameEn), 300),
        establishedYear: truncateUtf8(asString(settings.establishedYear), 40),
        establishedSubtitle: cleanLocalized(settings.establishedSubtitle, 300),
        founder: cleanLocalized(settings.founder, 300),
        motto: cleanLocalized(settings.motto, 300),
        mottoPlain: cleanLocalized(settings.mottoPlain, 300),
        portalBadge: cleanLocalized(settings.portalBadge, 200),
        logoSrc,
        ...(logoMedia ? { logoMedia } : {}),
        heroImage,
        ...(heroImageMedia ? { heroImageMedia } : {}),
        heroImageAlt: cleanLocalized(settings.heroImageAlt, 300),
        heroDescription: cleanLocalized(settings.heroDescription, 2000),
        heroPrimaryCtaLabel: cleanLocalized(settings.heroPrimaryCtaLabel, 200),
        heroSecondaryCtaLabel: cleanLocalized(settings.heroSecondaryCtaLabel, 200),
        stats: (Array.isArray(settings.stats) ? settings.stats : [])
          .slice(0, 8)
          .map((s) => ({
            value: cleanLocalized(s?.value, 120),
            label: cleanLocalized(s?.label, 120),
          })),
        updatedBy,
        updatedAt,
      });
    }
    case 'statistics':
      return stripUndefined({
        impactEyebrow: cleanLocalized(settings.impactEyebrow, 200),
        impactTitle: cleanLocalized(settings.impactTitle, 300),
        impactCards: (Array.isArray(settings.impactCards)
          ? settings.impactCards
          : DEFAULT_IMPACT_CARDS
        )
          .slice(0, 6)
          .map((card, idx) => ({
            id: truncateUtf8(asString(card?.id).trim(), 40) || `card-${idx}`,
            value: toBoundedNumber(card?.value, 0, 1000000, 1, 0),
            suffix: truncateUtf8(asString(card?.suffix), 20),
            autoSource:
              card?.autoSource === 'teachers' ||
              card?.autoSource === 'legacy' ||
              card?.autoSource === 'quality'
                ? card.autoSource
                : 'none',
            label: cleanLocalized(card?.label, 160),
            detail: cleanLocalized(card?.detail, 300),
          })),
        bentoEyebrow: cleanLocalized(settings.bentoEyebrow, 200),
        bentoTitle: cleanLocalized(settings.bentoTitle, 300),
        bentoSubtitle: cleanLocalized(settings.bentoSubtitle, 600),
        alCardTitle: cleanLocalized(settings.alCardTitle, 250),
        olCardTitle: cleanLocalized(settings.olCardTitle, 250),
        olCardNote: cleanLocalized(settings.olCardNote, 600),
        qualityCardTitle: cleanLocalized(settings.qualityCardTitle, 250),
        alPassRates: (Array.isArray(settings.alPassRates)
          ? settings.alPassRates
          : GCE_AL_PASS_RATES
        )
          .slice(0, 10)
          .map((row) => ({
            year: truncateUtf8(asString(row?.year).trim(), 40) || '—',
            passRate: toBoundedNumber(row?.passRate, 0, 100, 1, 0),
            highlight: cleanLocalized(row?.highlight, 300),
          })),
        olPassRates: (Array.isArray(settings.olPassRates)
          ? settings.olPassRates
          : GCE_OL_PASS_RATES
        )
          .slice(0, 10)
          .map((row) => ({
            year: truncateUtf8(asString(row?.year).trim(), 40) || '—',
            passRate: toBoundedNumber(row?.passRate, 0, 100, 1, 0),
            highlight: cleanLocalized(row?.highlight, 300),
          })),
        qualityIndicators: (Array.isArray(settings.qualityIndicators)
          ? settings.qualityIndicators
          : SCHOOL_QUALITY_INDICATORS
        )
          .slice(0, 8)
          .map((q) => ({
            year: truncateUtf8(asString(q?.year).trim(), 40) || '—',
            overallScore: toBoundedNumber(q?.overallScore, 0, 100, 1, 0),
            band: cleanLocalized(q?.band, 200),
          })),
        updatedBy,
        updatedAt,
      });
    case 'sections':
      return stripUndefined({
        topBarStaffLabel: cleanLocalized(settings.topBarStaffLabel, 120),
        searchPlaceholder: cleanLocalized(settings.searchPlaceholder, 160),
        welcomeEyebrow: cleanLocalized(settings.welcomeEyebrow, 160),
        welcomeCtaLabel: cleanLocalized(settings.welcomeCtaLabel, 160),
        mottoLabel: cleanLocalized(settings.mottoLabel, 160),
        viewAllNoticesLabel: cleanLocalized(settings.viewAllNoticesLabel, 160),
        footerContactHeading: cleanLocalized(settings.footerContactHeading, 160),
        aboutHistoryHeading: cleanLocalized(settings.aboutHistoryHeading, 200),
        aboutMilestonesHeading: cleanLocalized(settings.aboutMilestonesHeading, 200),
        aboutAtAGlanceHeading: cleanLocalized(settings.aboutAtAGlanceHeading, 200),
        aboutVisionEyebrow: cleanLocalized(settings.aboutVisionEyebrow, 160),
        aboutMissionEyebrow: cleanLocalized(settings.aboutMissionEyebrow, 160),
        aboutMottoEyebrow: cleanLocalized(settings.aboutMottoEyebrow, 160),
        aboutAnthemEyebrow: cleanLocalized(settings.aboutAnthemEyebrow, 160),
        aboutAnthemHeading: cleanLocalized(settings.aboutAnthemHeading, 200),
        principalDeskEyebrow: cleanLocalized(settings.principalDeskEyebrow, 200),
        deputiesHeading: cleanLocalized(settings.deputiesHeading, 250),
        pastPrincipalsHeading: cleanLocalized(settings.pastPrincipalsHeading, 250),
        teachingStaffHeading: cleanLocalized(settings.teachingStaffHeading, 200),
        nonAcademicHeading: cleanLocalized(settings.nonAcademicHeading, 200),
        clubsHeading: cleanLocalized(settings.clubsHeading, 200),
        parliamentEyebrow: cleanLocalized(settings.parliamentEyebrow, 200),
        parliamentHeading: cleanLocalized(settings.parliamentHeading, 200),
        parliamentBoardLabel: cleanLocalized(settings.parliamentBoardLabel, 200),
        sportsHeading: cleanLocalized(settings.sportsHeading, 200),
        contactSectionHeading: cleanLocalized(settings.contactSectionHeading, 200),
        studentConductRules: (Array.isArray(settings.studentConductRules)
          ? settings.studentConductRules
          : DEFAULT_STUDENT_CONDUCT_RULES
        )
          .slice(0, 15)
          .map((rule) => cleanLocalized(rule, 1000)),
        updatedBy,
        updatedAt,
      });
  }
}

export type SiteSettingsPartitionKey =
  | 'contact'
  | 'principal'
  | 'editorial'
  | 'navigation'
  | 'main'
  | 'statistics'
  | 'sections';

interface SchoolContentContextValue {
  settings: SiteSettings;
  homePrincipalPhoto: string;
  homePrincipalPhotoMedia?: MediaAssetMeta;
  pageBanners: Record<PageBannerKey, PageBannerItem>;
  slides: SlidePhoto[];
  notices: NoticeItem[];
  albums: GalleryAlbum[];
  teachingStaff: StaffMember[];
  nonAcademicStaff: StaffMember[];
  deputyPrincipals: DeputyPrincipal[];
  pastPrincipals: PastPrincipal[];
  historyMilestones: HistoryMilestone[];
  prefects: PrefectRow[];
  clubs: ClubInfo[];
  parliamentExecutive: ParliamentMember[];
  sportsAchievements: SportsAchievement[];
  authorizedTeachers: AuthorizedTeacher[];
  mediaAssets: MediaAssetRecord[];
  cmsInitialized: boolean;
  isLoadingContent: boolean;
  firestorePermissionDenied: boolean;
  user: User | null;
  authLoading: boolean;
  isAuthorizedTeacher: boolean;
  isOwnerAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  seedDatabaseWithDefaults: () => Promise<void>;
  restoreDefaultPhotos: () => Promise<void>;
  restoreDefaultBanners: () => Promise<void>;
  saveSiteSettings: (
    next: SiteSettings,
    partitionsToSave?: SiteSettingsPartitionKey[]
  ) => Promise<void>;
  saveHomePrincipalPhoto: (imageSrc: string, media?: MediaAssetMeta) => Promise<void>;
  upsertPageBanner: (banner: PageBannerItem) => Promise<void>;
  upsertSlide: (slide: Omit<SlidePhoto, 'id'> & { id?: string }) => Promise<void>;
  deleteSlide: (id: string) => Promise<void>;
  upsertNotice: (notice: Omit<NoticeItem, 'id' | 'docId'> & { docId?: string }) => Promise<void>;
  deleteNotice: (docId: string) => Promise<void>;
  upsertAlbum: (album: {
    docId?: string;
    slug?: string;
    title: LocalizedText;
    dateLabel: LocalizedText;
    coverSrc: string;
    coverMedia?: MediaAssetMeta;
    order: number;
  }) => Promise<string>;
  deleteAlbum: (albumDocId: string) => Promise<void>;
  addAlbumPhoto: (
    albumDocId: string,
    photo: { src: string; alt: LocalizedText; caption: LocalizedText; media?: MediaAssetMeta; order: number }
  ) => Promise<void>;
  updateAlbumPhoto: (photo: PhotoItem & { albumId: string }) => Promise<void>;
  deleteAlbumPhoto: (photoId: string) => Promise<void>;
  upsertStaff: (member: StaffMember & { category: 'teaching' | 'non-academic' }) => Promise<void>;
  deleteStaff: (id: string) => Promise<void>;
  upsertDeputyPrincipal: (row: DeputyPrincipal) => Promise<void>;
  deleteDeputyPrincipal: (id: string) => Promise<void>;
  upsertPastPrincipal: (row: PastPrincipal) => Promise<void>;
  deletePastPrincipal: (id: string) => Promise<void>;
  upsertMilestone: (item: HistoryMilestone) => Promise<void>;
  deleteMilestone: (id: string) => Promise<void>;
  upsertPrefect: (item: PrefectRow) => Promise<void>;
  deletePrefect: (id: string) => Promise<void>;
  upsertClub: (club: ClubInfo) => Promise<void>;
  deleteClub: (id: string) => Promise<void>;
  upsertParliamentMember: (item: { id?: string; title: LocalizedText; order: number }) => Promise<void>;
  deleteParliamentMember: (id: string) => Promise<void>;
  upsertSportAchievement: (item: SportsAchievement) => Promise<void>;
  deleteSportAchievement: (id: string) => Promise<void>;
  addAuthorizedTeacher: (email: string, name: string) => Promise<void>;
  removeAuthorizedTeacher: (emailKey: string) => Promise<void>;
}

const SchoolContentContext = createContext<SchoolContentContextValue | null>(null);

export function SchoolContentProvider({ children }: { children: ReactNode }) {
  const [cmsInitialized, setCmsInitialized] = useState(false);
  const [isLoadingContent, setIsLoadingContent] = useState(true);

  const [fsSettings, setFsSettings] = useState<SiteSettings | null>(null);
  const [fsHomePrincipalPhoto, setFsHomePrincipalPhoto] = useState<{
    imageSrc: string;
    media?: MediaAssetMeta;
  } | null>(null);
  const [fsPageBanners, setFsPageBanners] = useState<Partial<Record<PageBannerKey, PageBannerItem>>>({});
  const [fsSlides, setFsSlides] = useState<SlidePhoto[]>([]);
  const [fsNotices, setFsNotices] = useState<NoticeItem[]>([]);
  const [fsAlbums, setFsAlbums] = useState<Omit<GalleryAlbum, 'photos'>[]>([]);
  const [fsAlbumPhotos, setFsAlbumPhotos] = useState<PhotoItem[]>([]);
  const [fsStaff, setFsStaff] = useState<StaffMember[]>([]);
  const [fsDeputies, setFsDeputies] = useState<DeputyPrincipal[]>([]);
  const [fsPastPrincipals, setFsPastPrincipals] = useState<PastPrincipal[]>([]);
  const [fsMilestones, setFsMilestones] = useState<HistoryMilestone[]>([]);
  const [fsPrefects, setFsPrefects] = useState<PrefectRow[]>([]);
  const [fsClubs, setFsClubs] = useState<ClubInfo[]>([]);
  const [fsParliament, setFsParliament] = useState<ParliamentMember[]>([]);
  const [fsSports, setFsSports] = useState<SportsAchievement[]>([]);
  const [authorizedTeachers, setAuthorizedTeachers] = useState<AuthorizedTeacher[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetRecord[]>([]);
  const [firestorePermissionDenied, setFirestorePermissionDenied] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthorizedTeacher, setIsAuthorizedTeacher] = useState(false);
  const existingSiteSettingsRef = useRef<Set<SiteSettingsPartitionKey>>(new Set());

  const isOwnerAdmin = Boolean(
    user?.emailVerified && user.email?.toLowerCase() === OWNER_ADMIN_EMAIL
  );

  // Monitor auth state & verify teacher authorization
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setUser(null);
      setIsAuthorizedTeacher(false);
      setAuthLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser || !nextUser.emailVerified || !nextUser.email) {
        setIsAuthorizedTeacher(false);
        setAuthLoading(false);
        return;
      }
      try {
        await nextUser.getIdToken();
      } catch {
        // Proceed with cached token if network refresh fails transiently
      }
      const lowerEmail = nextUser.email.toLowerCase();
      if (lowerEmail === OWNER_ADMIN_EMAIL) {
        setIsAuthorizedTeacher(true);
        setAuthLoading(false);
        void ensureOwnerAdminBootstrapped(lowerEmail);
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'authorizedTeachers', lowerEmail));
        setIsAuthorizedTeacher(snap.exists());
      } catch {
        setIsAuthorizedTeacher(false);
      } finally {
        setAuthLoading(false);
      }
    });
    return unsub;
  }, []);

  const handleListenerError = useCallback((err: unknown, path: string) => {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code ?? '')
        : '';
    if (code === 'permission-denied') {
      setFirestorePermissionDenied(true);
    }
    console.warn(`Firestore listener warning (${path}):`, err instanceof Error ? err.message : err);
  }, []);

  // Subscribe to authorizedTeachers list and internal mediaAssets registry ONLY for authorized teachers
  useEffect(() => {
    if (!isFirebaseConfigured || !isAuthorizedTeacher) {
      setAuthorizedTeachers([]);
      setMediaAssets([]);
      return;
    }
    const unsubTeachers = onSnapshot(
      collection(db, 'authorizedTeachers'),
      (snap) => {
        const rows: AuthorizedTeacher[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            emailKey: d.id,
            email: String(data.email || d.id),
            name: String(data.name || ''),
            addedBy: String(data.addedBy || ''),
          };
        });
        setAuthorizedTeachers(rows);
      },
      (err) => handleListenerError(err, 'authorizedTeachers')
    );
    const unsubMedia = onSnapshot(
      collection(db, 'mediaAssets'),
      (snap) => {
        const rows: MediaAssetRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            provider: (data.provider as MediaAssetRecord['provider']) || 'cloudinary',
            publicId: String(data.publicId || ''),
            assetId: String(data.assetId || ''),
            secureUrl: String(data.secureUrl || ''),
            width: typeof data.width === 'number' ? data.width : undefined,
            height: typeof data.height === 'number' ? data.height : undefined,
            format: typeof data.format === 'string' ? data.format : undefined,
            bytes: typeof data.bytes === 'number' ? data.bytes : undefined,
            folder: typeof data.folder === 'string' ? data.folder : undefined,
            resourceType: typeof data.resourceType === 'string' ? data.resourceType : undefined,
            originalFilename:
              typeof data.originalFilename === 'string' ? data.originalFilename : undefined,
            caption: (data.caption as LocalizedText) || { ta: '', en: '' },
            alt: (data.alt as LocalizedText) || { ta: '', en: '' },
            contextPath: String(data.contextPath || ''),
            uploadedByUid: String(data.uploadedByUid || ''),
          };
        });
        setMediaAssets(rows);
      },
      (err) => handleListenerError(err, 'mediaAssets')
    );
    return () => {
      unsubTeachers();
      unsubMedia();
    };
  }, [handleListenerError, isAuthorizedTeacher]);

  // Subscribe to public school content collections
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setFsSettings(null);
      setCmsInitialized(false);
      setIsLoadingContent(false);
      return;
    }
    const unsubSettings = onSnapshot(
      collection(db, 'siteSettings'),
      (snap) => {
        setFirestorePermissionDenied(false);
        const docsById: Record<string, Partial<SiteSettings>> = {};
        const nextExisting = new Set<SiteSettingsPartitionKey>();
        snap.docs.forEach((d) => {
          docsById[d.id] = d.data() as Partial<SiteSettings>;
          if (
            d.id === 'contact' ||
            d.id === 'principal' ||
            d.id === 'editorial' ||
            d.id === 'navigation' ||
            d.id === 'main' ||
            d.id === 'statistics' ||
            d.id === 'sections'
          ) {
            nextExisting.add(d.id);
          }
        });
        existingSiteSettingsRef.current = nextExisting;
        if (docsById.main) {
          const merged: Partial<SiteSettings> = {
            ...docsById.main,
            ...(docsById.contact || {}),
            ...(docsById.principal || {}),
            ...(docsById.editorial || {}),
            ...(docsById.navigation || {}),
            ...(docsById.statistics || {}),
            ...(docsById.sections || {}),
          };
          const year = merged.establishedYear || DEFAULT_SITE_SETTINGS.establishedYear;
          const rawSub = merged.establishedSubtitle || DEFAULT_SITE_SETTINGS.establishedSubtitle;
          const rawDeskEyebrow = merged.principalDeskEyebrow;
          const isLegacyDeskEyebrow =
            !rawDeskEyebrow ||
            rawDeskEyebrow.ta?.trim() === 'அதிபரின் உரை' ||
            /^from the principal['’]s desk$/i.test(rawDeskEyebrow.en?.trim() || '');
          const rawMsgHeading = merged.principalMessageHeading;
          const isLegacyMsgHeading =
            !rawMsgHeading ||
            rawMsgHeading.ta?.trim() === 'அதிபரின் செய்தி' ||
            /^principal['’]s message$/i.test(rawMsgHeading.en?.trim() || '');

          setFsSettings({
            ...DEFAULT_SITE_SETTINGS,
            ...merged,
            facebookUrl:
              typeof merged.facebookUrl === 'string'
                ? merged.facebookUrl
                : DEFAULT_SITE_SETTINGS.facebookUrl,
            principalDeskEyebrow: isLegacyDeskEyebrow
              ? DEFAULT_SITE_SETTINGS.principalDeskEyebrow
              : rawDeskEyebrow,
            principalMessageHeading: isLegacyMsgHeading
              ? DEFAULT_SITE_SETTINGS.principalMessageHeading
              : rawMsgHeading,
            establishedSubtitle: {
              ta: cleanTamilSubtitle(rawSub.ta, year),
              en: rawSub.en || DEFAULT_SITE_SETTINGS.establishedSubtitle.en,
            },
            heroImage:
              resolveCampusImageSrc(merged.heroImage) || DEFAULT_SITE_SETTINGS.heroImage,
            principalPortrait:
              resolveCampusImageSrc(merged.principalPortrait) ||
              DEFAULT_SITE_SETTINGS.principalPortrait,
            staffGroupPhoto:
              resolveCampusImageSrc(merged.staffGroupPhoto) ||
              STAFF_GROUP_PHOTO,
            logoSrc: resolveCampusImageSrc(merged.logoSrc) || SCHOOL_INFO.logoSrc,
            navLabels: {
              ...DEFAULT_NAV_LABELS,
              ...(merged.navLabels || {}),
            },
          });
          setCmsInitialized(true);
        } else {
          setFsSettings(null);
          setCmsInitialized(false);
        }
        setIsLoadingContent(false);
      },
      (err) => {
        handleListenerError(err, 'siteSettings');
        setIsLoadingContent(false);
      }
    );

    const unsubPageBanners = onSnapshot(
      collection(db, 'pageBanners'),
      (snap) => {
        const nextMap: Partial<Record<PageBannerKey, PageBannerItem>> = {};
        let nextHomePrincipal: { imageSrc: string; media?: MediaAssetMeta } | null = null;
        snap.docs.forEach((d) => {
          if (d.id === HOME_PRINCIPAL_BANNER_ID) {
            const data = d.data();
            const resolved = resolveCampusImageSrc(String(data.imageSrc || ''));
            if (resolved) {
              nextHomePrincipal = {
                imageSrc: resolved,
                media: data.media as MediaAssetMeta | undefined,
              };
            }
            return;
          }
          const key = d.id as PageBannerKey;
          if (!PAGE_BANNER_KEYS.includes(key)) return;
          const data = d.data();
          const fallback = DEFAULT_PAGE_BANNERS[key];
          const rawDescription = (data.description as LocalizedText) || fallback.description;
          const normalizedDescription =
            key === 'students' &&
            rawDescription.en?.trim() ===
              'Student leadership, board of prefects, and campus conduct guidelines at Kondavil Hindu College.'
              ? { ...rawDescription, en: fallback.description.en }
              : rawDescription;
          nextMap[key] = {
            id: key,
            title: (data.title as LocalizedText) || fallback.title,
            description: normalizedDescription,
            imageSrc: resolveCampusImageSrc(String(data.imageSrc || '')) || fallback.imageSrc,
            media: data.media as MediaAssetMeta | undefined,
            order: typeof data.order === 'number' ? data.order : fallback.order,
          };
        });
        setFsHomePrincipalPhoto(nextHomePrincipal);
        setFsPageBanners(nextMap);
      },
      (err) => handleListenerError(err, 'pageBanners')
    );

    const unsubSlides = onSnapshot(
      collection(db, 'slides'),
      (snap) => {
        const rows = snap.docs.map((d) => {
          const data = d.data() as Omit<SlidePhoto, 'id'>;
          return {
            ...data,
            src: resolveCampusImageSrc(data.src) || data.src,
            media: data.media,
            id: d.id,
          };
        });
        rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFsSlides(rows);
      },
      (err) => handleListenerError(err, 'slides')
    );

    const unsubNotices = onSnapshot(
      collection(db, 'notices'),
      (snap) => {
        const rows = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            docId: d.id,
            slug: String(data.slug || d.id),
            title: data.title as LocalizedText,
            dateLabel: data.dateLabel as LocalizedText,
            excerpt: data.excerpt as LocalizedText,
            paragraphs: (data.paragraphs as LocalizedText[]) || [],
            isQuote: Boolean(data.isQuote),
            order: Number(data.order ?? 0),
          } satisfies NoticeItem;
        });
        rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFsNotices(rows);
      },
      (err) => handleListenerError(err, 'notices')
    );

    const unsubAlbums = onSnapshot(
      collection(db, 'albums'),
      (snap) => {
        const rows = snap.docs.map((d) => {
          const data = d.data();
          const rawCover = String(data.coverSrc || '');
          return {
            id: d.id,
            docId: d.id,
            slug: String(data.slug || d.id),
            title: data.title as LocalizedText,
            dateLabel: data.dateLabel as LocalizedText,
            coverSrc: resolveCampusImageSrc(rawCover) || rawCover,
            coverMedia: data.coverMedia as MediaAssetMeta | undefined,
            order: Number(data.order ?? 0),
          };
        });
        rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFsAlbums(rows);
      },
      (err) => handleListenerError(err, 'albums')
    );

    const unsubAlbumPhotos = onSnapshot(
      collection(db, 'albumPhotos'),
      (snap) => {
        const rows = snap.docs.map((d) => {
          const data = d.data();
          const rawSrc = String(data.src || '');
          return {
            id: d.id,
            albumId: String(data.albumId || ''),
            src: resolveCampusImageSrc(rawSrc) || rawSrc,
            alt: data.alt as LocalizedText,
            caption: data.caption as LocalizedText,
            media: data.media as MediaAssetMeta | undefined,
            order: Number(data.order ?? 0),
          } satisfies PhotoItem;
        });
        rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFsAlbumPhotos(rows);
      },
      (err) => handleListenerError(err, 'albumPhotos')
    );

    const unsubStaff = onSnapshot(
      collection(db, 'staff'),
      (snap) => {
        const rows = snap.docs.map((d) => ({
          ...(d.data() as StaffMember),
          id: d.id,
        }));
        rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFsStaff(rows);
      },
      (err) => handleListenerError(err, 'staff')
    );

    const unsubDeputies = onSnapshot(
      collection(db, 'deputyPrincipals'),
      (snap) => {
        const rows = snap.docs.map((d) => ({
          ...(d.data() as DeputyPrincipal),
          id: d.id,
        }));
        rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFsDeputies(rows);
      },
      (err) => handleListenerError(err, 'deputyPrincipals')
    );

    const unsubPast = onSnapshot(
      collection(db, 'pastPrincipals'),
      (snap) => {
        const rows = snap.docs.map((d) => ({
          ...(d.data() as PastPrincipal),
          id: d.id,
        }));
        rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFsPastPrincipals(rows);
      },
      (err) => handleListenerError(err, 'pastPrincipals')
    );

    const unsubMilestones = onSnapshot(
      collection(db, 'historyMilestones'),
      (snap) => {
        const rows = snap.docs.map((d) => ({
          ...(d.data() as HistoryMilestone),
          id: d.id,
        }));
        rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFsMilestones(rows);
      },
      (err) => handleListenerError(err, 'historyMilestones')
    );

    const unsubPrefects = onSnapshot(
      collection(db, 'prefects'),
      (snap) => {
        const rows = snap.docs.map((d) => ({
          ...(d.data() as PrefectRow),
          id: d.id,
        }));
        rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFsPrefects(rows);
      },
      (err) => handleListenerError(err, 'prefects')
    );

    const unsubClubs = onSnapshot(
      collection(db, 'clubs'),
      (snap) => {
        const rows = snap.docs.map((d, idx) => {
          const raw = d.data() as ClubInfo;
          const orderNum = typeof raw.order === 'number' ? raw.order : idx;
          return {
            ...raw,
            id: d.id,
            coverSrc:
              resolveCampusImageSrc(raw.coverSrc) || getDefaultClubCover(orderNum),
            coverMedia: raw.coverMedia,
          };
        });
        rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFsClubs(rows);
      },
      (err) => handleListenerError(err, 'clubs')
    );

    const unsubParliament = onSnapshot(
      collection(db, 'parliament'),
      (snap) => {
        const rows = snap.docs.map((d) => ({
          ...(d.data() as Omit<ParliamentMember, 'id'>),
          id: d.id,
        }));
        rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFsParliament(rows);
      },
      (err) => handleListenerError(err, 'parliament')
    );

    const unsubSports = onSnapshot(
      collection(db, 'sports'),
      (snap) => {
        const rows = snap.docs.map((d) => ({
          ...(d.data() as SportsAchievement),
          id: d.id,
        }));
        rows.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        setFsSports(rows);
      },
      (err) => handleListenerError(err, 'sports')
    );

    return () => {
      unsubSettings();
      unsubPageBanners();
      unsubSlides();
      unsubNotices();
      unsubAlbums();
      unsubAlbumPhotos();
      unsubStaff();
      unsubDeputies();
      unsubPast();
      unsubMilestones();
      unsubPrefects();
      unsubClubs();
      unsubParliament();
      unsubSports();
    };
  }, [handleListenerError]);

  const settings = useMemo(() => {
    const base = cmsInitialized && fsSettings ? fsSettings : DEFAULT_SITE_SETTINGS;
    const syncedPhone = (base.phone || SCHOOL_INFO.phone).trim();
    const syncedStats = (base.stats || DEFAULT_SITE_SETTINGS.stats).map((stat) => {
      const isPhoneStat =
        /தொலைபேசி/i.test(stat.label?.ta || '') ||
        /college office|telephone|phone/i.test(stat.label?.en || '') ||
        stat.value?.en?.trim() === SCHOOL_INFO.phone;
      if (!isPhoneStat) return stat;
      return {
        ...stat,
        value: { ta: syncedPhone, en: syncedPhone },
      };
    });
    return {
      ...base,
      facebookUrl:
        typeof base.facebookUrl === 'string'
          ? base.facebookUrl
          : DEFAULT_SITE_SETTINGS.facebookUrl,
      stats: syncedStats,
    };
  }, [cmsInitialized, fsSettings]);

  const homePrincipalPhoto = useMemo(
    () => (fsHomePrincipalPhoto?.imageSrc ? fsHomePrincipalPhoto.imageSrc : settings.principalPortrait),
    [fsHomePrincipalPhoto, settings.principalPortrait]
  );

  const homePrincipalPhotoMedia = useMemo(
    () => (fsHomePrincipalPhoto?.imageSrc ? fsHomePrincipalPhoto.media : settings.principalPortraitMedia),
    [fsHomePrincipalPhoto, settings.principalPortraitMedia]
  );

  const pageBanners = useMemo<Record<PageBannerKey, PageBannerItem>>(() => {
    const merged = { ...DEFAULT_PAGE_BANNERS };
    if (cmsInitialized) {
      PAGE_BANNER_KEYS.forEach((key) => {
        if (fsPageBanners[key]) {
          merged[key] = fsPageBanners[key]!;
        }
      });
    }
    return merged;
  }, [cmsInitialized, fsPageBanners]);

  const slides = useMemo(
    () => (cmsInitialized ? fsSlides : DEFAULT_SLIDES),
    [cmsInitialized, fsSlides]
  );

  const notices = useMemo(
    () => (cmsInitialized ? fsNotices : DEFAULT_NOTICES),
    [cmsInitialized, fsNotices]
  );

  const albums = useMemo<GalleryAlbum[]>(() => {
    if (!cmsInitialized) return DEFAULT_ALBUMS;
    return fsAlbums.map((album) => {
      const photos = fsAlbumPhotos.filter((p) => p.albumId === album.docId);
      return {
        ...album,
        photos,
      };
    });
  }, [cmsInitialized, fsAlbums, fsAlbumPhotos]);

  const teachingStaff = useMemo(() => {
    if (!cmsInitialized) return DEFAULT_TEACHING_STAFF;
    return fsStaff.filter((s) => s.category !== 'non-academic');
  }, [cmsInitialized, fsStaff]);

  const nonAcademicStaff = useMemo(() => {
    if (!cmsInitialized) return DEFAULT_NON_ACADEMIC_STAFF;
    return fsStaff.filter((s) => s.category === 'non-academic');
  }, [cmsInitialized, fsStaff]);

  const deputyPrincipals = useMemo(
    () => (cmsInitialized ? fsDeputies : DEFAULT_DEPUTY_PRINCIPALS),
    [cmsInitialized, fsDeputies]
  );

  const pastPrincipals = useMemo(
    () => (cmsInitialized ? fsPastPrincipals : DEFAULT_PAST_PRINCIPALS),
    [cmsInitialized, fsPastPrincipals]
  );

  const historyMilestones = useMemo(
    () => (cmsInitialized ? fsMilestones : DEFAULT_MILESTONES),
    [cmsInitialized, fsMilestones]
  );

  const prefects = useMemo(
    () => (cmsInitialized ? fsPrefects : DEFAULT_PREFECTS),
    [cmsInitialized, fsPrefects]
  );

  const clubs = useMemo(
    () => (cmsInitialized ? fsClubs : DEFAULT_CLUBS),
    [cmsInitialized, fsClubs]
  );

  const parliamentExecutive = useMemo(
    () => (cmsInitialized ? fsParliament : DEFAULT_PARLIAMENT),
    [cmsInitialized, fsParliament]
  );

  const sportsAchievements = useMemo(
    () => (cmsInitialized ? fsSports : DEFAULT_SPORTS),
    [cmsInitialized, fsSports]
  );

  const seedAllDefaults = useCallback(async (overrideSettings?: SiteSettings) => {
    const email = requireVerifiedCmsEmail();

    const commitChunked = async (
      label: string,
      entries: Array<{ path: string; data: Record<string, unknown> }>,
      chunkSize = 5
    ) => {
      for (let i = 0; i < entries.length; i += chunkSize) {
        const chunk = entries.slice(i, i + chunkSize).map((entry) => ({
          path: entry.path,
          data: stripUndefined(entry.data),
        }));
        const b = writeBatch(db);
        chunk.forEach((entry) => {
          b.set(doc(db, entry.path), entry.data);
        });
        try {
          await b.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `${label}#${Math.floor(i / chunkSize)}`, chunk);
        }
      }
    };

    await commitChunked(
      'seed:pageBanners',
      PAGE_BANNER_KEYS.map((key) => {
        const banner = DEFAULT_PAGE_BANNERS[key];
        return {
          path: `pageBanners/${key}`,
          data: {
            title: cleanLocalized(banner.title, 300),
            description: cleanLocalized(banner.description, 1500),
            imageSrc: requireValidImageSrc(banner.imageSrc, '', 600000),
            order: toFiniteNumber(banner.order, 0),
            updatedAt: serverTimestamp(),
          },
        };
      })
    );

    await commitChunked(
      'seed:slides',
      DEFAULT_SLIDES.map((s, idx) => {
        const id = sanitizeFirestoreId(s.id, 'slide', String(idx));
        return {
          path: `slides/${id}`,
          data: {
            src: requireValidImageSrc(s.src),
            alt: cleanLocalized(s.alt, 300),
            caption: cleanLocalized(s.caption, 400),
            tag: cleanLocalized(s.tag, 200),
            order: toFiniteNumber(idx, 0),
            updatedAt: serverTimestamp(),
          },
        };
      })
    );

    await commitChunked(
      'seed:notices',
      DEFAULT_NOTICES.map((n, idx) => {
        const id = sanitizeFirestoreId(n.docId || `notice-${idx}`, 'notice');
        const paras = (Array.isArray(n.paragraphs) && n.paragraphs.length > 0
          ? n.paragraphs
          : [n.excerpt || n.title]
        )
          .slice(0, 20)
          .map((p) => cleanLocalized(p, 5000));
        return {
          path: `notices/${id}`,
          data: {
            slug: sanitizeSlugId(n.slug, 'notice', id),
            title: cleanLocalized(n.title, 300),
            dateLabel: cleanLocalized(n.dateLabel, 120),
            excerpt: cleanLocalized(n.excerpt, 1500),
            paragraphs: paras,
            isQuote: Boolean(n.isQuote),
            order: toFiniteNumber(idx, 0),
            updatedAt: serverTimestamp(),
          },
        };
      })
    );

    await commitChunked(
      'seed:albums',
      DEFAULT_ALBUMS.map((album, idx) => {
        const albumId = sanitizeFirestoreId(album.docId || `album-${album.id}`, 'album');
        return {
          path: `albums/${albumId}`,
          data: {
            slug: sanitizeSlugId(album.slug, 'album', albumId),
            title: cleanLocalized(album.title, 300),
            dateLabel: cleanLocalized(album.dateLabel, 120),
            coverSrc: requireValidImageSrc(album.coverSrc),
            order: toFiniteNumber(idx, 0),
            updatedAt: serverTimestamp(),
          },
        };
      })
    );

    const photoEntries: Array<{ path: string; data: Record<string, unknown> }> = [];
    DEFAULT_ALBUMS.forEach((album) => {
      const albumId = sanitizeFirestoreId(album.docId || `album-${album.id}`, 'album');
      album.photos.forEach((photo, pIdx) => {
        const photoId = sanitizeFirestoreId(photo.id, 'photo', `${albumId}-${pIdx}`);
        photoEntries.push({
          path: `albumPhotos/${photoId}`,
          data: {
            albumId,
            src: requireValidImageSrc(photo.src),
            alt: cleanLocalized(photo.alt, 300),
            caption: cleanLocalized(photo.caption, 400),
            order: toFiniteNumber(pIdx, 0),
            updatedAt: serverTimestamp(),
          },
        });
      });
    });
    await commitChunked('seed:albumPhotos', photoEntries);

    await commitChunked('seed:staff', [
      ...DEFAULT_TEACHING_STAFF.map((t, idx) => {
        const id = sanitizeFirestoreId(t.id || `teach-${idx}`, 'teach');
        return {
          path: `staff/${id}`,
          data: {
            category: 'teaching',
            name: truncateUtf8(asString(t.name).trim(), 200) || '—',
            role: { ta: '', en: '' },
            qualifications: truncateUtf8(asString(t.qualifications).trim(), 300),
            order: toFiniteNumber(idx, 0),
          },
        };
      }),
      ...DEFAULT_NON_ACADEMIC_STAFF.map((s, idx) => {
        const id = sanitizeFirestoreId(s.id || `nonacad-${idx}`, 'nonacad');
        return {
          path: `staff/${id}`,
          data: {
            category: 'non-academic',
            name: truncateUtf8(asString(s.name).trim(), 200) || '—',
            role: s.role ? cleanLocalized(s.role, 200) : { ta: '', en: '' },
            qualifications: truncateUtf8(asString(s.qualifications).trim(), 300),
            order: 1000 + toFiniteNumber(idx, 0),
          },
        };
      }),
    ]);

    await commitChunked(
      'seed:deputyPrincipals',
      DEFAULT_DEPUTY_PRINCIPALS.map((d, idx) => {
        const id = sanitizeFirestoreId(d.id || `deputy-${idx}`, 'deputy');
        return {
          path: `deputyPrincipals/${id}`,
          data: {
            name: truncateUtf8(asString(d.name).trim(), 200) || '—',
            role: cleanLocalized(d.role, 200),
            order: toFiniteNumber(idx, 0),
          },
        };
      })
    );

    await commitChunked(
      'seed:pastPrincipals',
      DEFAULT_PAST_PRINCIPALS.map((p, idx) => {
        const id = sanitizeFirestoreId(p.id || `past-${idx}`, 'past');
        return {
          path: `pastPrincipals/${id}`,
          data: {
            period: cleanLocalized(p.period, 120),
            name: cleanLocalized(p.name, 300),
            order: toFiniteNumber(idx, 0),
          },
        };
      })
    );

    await commitChunked(
      'seed:historyMilestones',
      DEFAULT_MILESTONES.map((m, idx) => {
        const id = sanitizeFirestoreId(m.id || `ms-${idx}`, 'ms');
        return {
          path: `historyMilestones/${id}`,
          data: {
            year: truncateUtf8(asString(m.year).trim(), 40) || '—',
            description: cleanLocalized(m.description, 2000),
            order: toFiniteNumber(idx, 0),
          },
        };
      })
    );

    await commitChunked(
      'seed:prefects',
      DEFAULT_PREFECTS.map((p, idx) => {
        const id = sanitizeFirestoreId(p.id || `prefect-${idx}`, 'prefect');
        return {
          path: `prefects/${id}`,
          data: {
            role: cleanLocalized(p.role, 200),
            name: truncateUtf8(asString(p.name).trim(), 200) || '—',
            grade: truncateUtf8(asString(p.grade).trim(), 40) || '—',
            order: toFiniteNumber(idx, 0),
          },
        };
      })
    );

    await commitChunked(
      'seed:clubs',
      DEFAULT_CLUBS.map((c, idx) => {
        const id = sanitizeFirestoreId(c.id || `club-${idx}`, 'club');
        return {
          path: `clubs/${id}`,
          data: {
            name: cleanLocalized(c.name, 250),
            teacherInCharge: cleanLocalized(c.teacherInCharge, 1000),
            coverSrc: requireValidImageSrc(c.coverSrc, getDefaultClubCover(idx), 600000),
            members: (Array.isArray(c.members) ? c.members : [])
              .slice(0, 30)
              .map((m) => cleanLocalized(m, 400)),
            order: toFiniteNumber(idx, 0),
          },
        };
      })
    );

    await commitChunked(
      'seed:parliament',
      DEFAULT_PARLIAMENT.map((p, idx) => {
        const id = sanitizeFirestoreId(p.id, 'parl', String(idx));
        return {
          path: `parliament/${id}`,
          data: {
            title: cleanLocalized(p.title, 400),
            order: toFiniteNumber(idx, 0),
          },
        };
      })
    );

    await commitChunked(
      'seed:sports',
      DEFAULT_SPORTS.map((s, idx) => {
        const id = sanitizeFirestoreId(s.id || `sport-${idx}`, 'sport');
        return {
          path: `sports/${id}`,
          data: {
            ageGroup: cleanLocalized(s.ageGroup, 120),
            studentName: cleanLocalized(s.studentName, 200),
            event: cleanLocalized(s.event, 200),
            place: cleanLocalized(s.place, 120),
            order: toFiniteNumber(idx, 0),
          },
        };
      })
    );

    const orderedPartitionKeys: SiteSettingsPartitionKey[] = [
      'contact',
      'principal',
      'editorial',
      'navigation',
      'main',
      'statistics',
      'sections',
    ];
    const targetSettings = overrideSettings || DEFAULT_SITE_SETTINGS;
    for (const docId of orderedPartitionKeys) {
      const payload = serializeSiteSettingsPartition(docId, targetSettings, email);
      if (docId === 'statistics') {
        console.log('STATS PAYLOAD', JSON.stringify(payload));
      }
      try {
        await setDoc(doc(db, 'siteSettings', docId), payload);
      } catch (err) {
        console.error(
          `Firestore write error for siteSettings/${docId}:`,
          err instanceof Error ? err.message : err,
          payload
        );
        handleFirestoreError(err, OperationType.WRITE, `siteSettings/${docId}`, payload);
      }
    }

    await ensureOwnerAdminBootstrapped(email);
  }, []);

  const seedDatabaseWithDefaults = useCallback(async () => {
    await seedAllDefaults();
  }, [seedAllDefaults]);

  const ensureCmsReady = useCallback(async () => {
    requireVerifiedCmsEmail();
    if (!cmsInitialized) {
      await seedAllDefaults();
    }
  }, [cmsInitialized, seedAllDefaults]);

  const restoreDefaultPhotos = useCallback(async () => {
    await ensureCmsReady();

    const commitPhotoChunk = async (
      label: string,
      entries: Array<{ path: string; data: Record<string, unknown> }>,
      chunkSize = 5
    ) => {
      for (let i = 0; i < entries.length; i += chunkSize) {
        const chunk = entries.slice(i, i + chunkSize).map((entry) => ({
          path: entry.path,
          data: stripUndefined(entry.data),
        }));
        const b = writeBatch(db);
        chunk.forEach((entry) => {
          b.set(doc(db, entry.path), entry.data);
        });
        try {
          await b.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `${label}#${Math.floor(i / chunkSize)}`, chunk);
        }
      }
    };

    await commitPhotoChunk(
      'restore-slides',
      DEFAULT_SLIDES.map((s, idx) => {
        const id = sanitizeFirestoreId(s.id, 'slide', String(idx));
        return {
          path: `slides/${id}`,
          data: {
            src: requireValidImageSrc(s.src),
            alt: cleanLocalized(s.alt, 300),
            caption: cleanLocalized(s.caption, 400),
            tag: cleanLocalized(s.tag, 200),
            order: toFiniteNumber(idx, 0),
            updatedAt: serverTimestamp(),
          },
        };
      })
    );

    await commitPhotoChunk(
      'restore-albums',
      DEFAULT_ALBUMS.map((album, idx) => {
        const albumId = sanitizeFirestoreId(album.docId || `album-${album.id}`, 'album');
        return {
          path: `albums/${albumId}`,
          data: {
            slug: sanitizeSlugId(album.slug, 'album', albumId),
            title: cleanLocalized(album.title, 300),
            dateLabel: cleanLocalized(album.dateLabel, 120),
            coverSrc: requireValidImageSrc(album.coverSrc),
            order: toFiniteNumber(idx, 0),
            updatedAt: serverTimestamp(),
          },
        };
      })
    );

    const albumPhotoEntries: Array<{ path: string; data: Record<string, unknown> }> = [];
    DEFAULT_ALBUMS.forEach((album) => {
      const albumId = sanitizeFirestoreId(album.docId || `album-${album.id}`, 'album');
      album.photos.forEach((photo, pIdx) => {
        const photoId = sanitizeFirestoreId(photo.id, 'photo', `${albumId}-${pIdx}`);
        albumPhotoEntries.push({
          path: `albumPhotos/${photoId}`,
          data: {
            albumId,
            src: requireValidImageSrc(photo.src),
            alt: cleanLocalized(photo.alt, 300),
            caption: cleanLocalized(photo.caption, 400),
            order: toFiniteNumber(pIdx, 0),
            updatedAt: serverTimestamp(),
          },
        });
      });
    });
    await commitPhotoChunk('restore-albumPhotos', albumPhotoEntries);
  }, [ensureCmsReady]);

  const restoreDefaultBanners = useCallback(async () => {
    await ensureCmsReady();
    for (let i = 0; i < PAGE_BANNER_KEYS.length; i += 5) {
      const chunk = PAGE_BANNER_KEYS.slice(i, i + 5);
      const batchPayloads: Array<{ path: string; data: Record<string, unknown> }> = [];
      const bannerBatch = writeBatch(db);
      chunk.forEach((key) => {
        const b = DEFAULT_PAGE_BANNERS[key];
        const data = stripUndefined({
          title: cleanLocalized(b.title, 300),
          description: cleanLocalized(b.description, 1500),
          imageSrc: requireValidImageSrc(b.imageSrc, '', 600000),
          order: toFiniteNumber(b.order, 0),
          updatedAt: serverTimestamp(),
        });
        batchPayloads.push({ path: `pageBanners/${key}`, data });
        bannerBatch.set(doc(db, 'pageBanners', key), data);
      });
      try {
        await bannerBatch.commit();
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.WRITE,
          `restore-default-banners#${Math.floor(i / 5)}`,
          batchPayloads
        );
      }
    }
  }, [ensureCmsReady]);

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured) {
      throw new Error(
        'Firebase is not configured yet. Add your VITE_FIREBASE_* keys to .env or connect Firebase to enable teacher sign-in.'
      );
    }
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    if (!isFirebaseConfigured) return;
    await signOut(auth);
  }, []);

  const syncMediaAssetRecord = useCallback(
    async ({
      meta,
      src,
      caption,
      alt,
      contextPath,
    }: {
      meta?: MediaAssetMeta;
      src: string;
      caption?: LocalizedText;
      alt?: LocalizedText;
      contextPath: string;
    }) => {
      const cleanMeta = sanitizeMediaMeta(meta, src);
      const uid = auth.currentUser?.uid;
      if (!cleanMeta || cleanMeta.provider !== 'cloudinary' || !cleanMeta.publicId || !uid) {
        return;
      }
      const docId = makeMediaAssetDocId(cleanMeta.publicId);
      const ref = doc(db, 'mediaAssets', docId);
      const cleanCaption = cleanLocalized(caption || { ta: '', en: '' }, 500);
      const cleanAlt = cleanLocalized(alt || caption || { ta: '', en: '' }, 300);
      const cleanContext = truncateUtf8(contextPath, 200) || 'cms';

      let lastPayload: Record<string, unknown> | undefined;
      try {
        const snap = await getDoc(ref);
        const optionalFields: Record<string, unknown> = {
          resourceType: 'image',
        };
        if (typeof cleanMeta.width === 'number') optionalFields.width = cleanMeta.width;
        if (typeof cleanMeta.height === 'number') optionalFields.height = cleanMeta.height;
        if (cleanMeta.format) optionalFields.format = cleanMeta.format;
        if (typeof cleanMeta.bytes === 'number') optionalFields.bytes = cleanMeta.bytes;
        if (cleanMeta.folder) optionalFields.folder = cleanMeta.folder;
        if (cleanMeta.originalFilename) optionalFields.originalFilename = cleanMeta.originalFilename;

        if (snap.exists()) {
          lastPayload = stripUndefined({
            secureUrl: cleanMeta.secureUrl,
            publicId: cleanMeta.publicId,
            assetId: cleanMeta.assetId,
            ...optionalFields,
            caption: cleanCaption,
            alt: cleanAlt,
            contextPath: cleanContext,
            updatedAt: serverTimestamp(),
          });
          await updateDoc(ref, lastPayload);
        } else {
          lastPayload = stripUndefined({
            provider: 'cloudinary',
            publicId: cleanMeta.publicId,
            assetId: cleanMeta.assetId,
            secureUrl: cleanMeta.secureUrl,
            ...optionalFields,
            caption: cleanCaption,
            alt: cleanAlt,
            contextPath: cleanContext,
            uploadedByUid: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await setDoc(ref, lastPayload);
        }
      } catch (err) {
        // Non-blocking catalog sync so core CMS writes never fail if asset metadata is minimal
        const errCode =
          err && typeof err === 'object' && 'code' in err
            ? String((err as { code?: unknown }).code ?? '')
            : undefined;
        console.warn('Media asset catalog sync failed:', {
          path: `mediaAssets/${docId}`,
          errorCode: errCode,
          error: err instanceof Error ? err.message : String(err),
          payload: lastPayload,
        });
      }
    },
    []
  );

  const cleanupUnusedCloudinaryAsset = useCallback(
    async (
      candidates: Array<{ url?: string; meta?: MediaAssetMeta }>,
      excluded?: {
        settingField?: 'logoSrc' | 'heroImage' | 'principalPortrait' | 'staffGroupPhoto';
        bannerId?: string;
        slideId?: string;
        albumId?: string;
        albumPhotoId?: string;
        clubId?: string;
      }
    ) => {
      const candidateIds = new Set<string>();
      for (const item of candidates) {
        if (item.meta?.provider === 'cloudinary' && item.meta.publicId) {
          candidateIds.add(item.meta.publicId);
        } else if (isCloudinaryUrl(item.url)) {
          const pid = extractCloudinaryPublicId(item.url);
          if (pid) candidateIds.add(pid);
        }
      }
      if (candidateIds.size === 0) return;

      const activeIds = new Set<string>();
      const register = (url?: string, meta?: MediaAssetMeta) => {
        if (meta?.provider === 'cloudinary' && meta.publicId) {
          activeIds.add(meta.publicId);
          return;
        }
        if (isCloudinaryUrl(url)) {
          const pid = extractCloudinaryPublicId(url);
          if (pid) activeIds.add(pid);
        }
      };

      if (fsSettings) {
        if (excluded?.settingField !== 'logoSrc') register(fsSettings.logoSrc, fsSettings.logoMedia);
        if (excluded?.settingField !== 'heroImage') register(fsSettings.heroImage, fsSettings.heroImageMedia);
        if (excluded?.settingField !== 'principalPortrait') {
          register(fsSettings.principalPortrait, fsSettings.principalPortraitMedia);
        }
        if (excluded?.settingField !== 'staffGroupPhoto') {
          register(fsSettings.staffGroupPhoto, fsSettings.staffGroupPhotoMedia);
        }
      }
      Object.entries(fsPageBanners).forEach(([key, b]) => {
        if (b && key !== excluded?.bannerId) register(b.imageSrc, b.media);
      });
      if (fsHomePrincipalPhoto && excluded?.bannerId !== HOME_PRINCIPAL_BANNER_ID) {
        register(fsHomePrincipalPhoto.imageSrc, fsHomePrincipalPhoto.media);
      }
      fsSlides.forEach((s) => {
        if (s.id !== excluded?.slideId) register(s.src, s.media);
      });
      fsAlbums.forEach((a) => {
        const aid = a.docId || String(a.id);
        if (aid !== excluded?.albumId) register(a.coverSrc, a.coverMedia);
      });
      fsAlbumPhotos.forEach((p) => {
        if (p.id !== excluded?.albumPhotoId && p.albumId !== excluded?.albumId) {
          register(p.src, p.media);
        }
      });
      fsClubs.forEach((c) => {
        if (c.id !== excluded?.clubId) register(c.coverSrc, c.coverMedia);
      });

      for (const publicId of candidateIds) {
        if (activeIds.has(publicId)) continue;
        try {
          await deleteDoc(doc(db, 'mediaAssets', makeMediaAssetDocId(publicId)));
        } catch {
          // Ignore if catalog doc did not exist
        }
        try {
          await deleteCloudinaryAsset(publicId);
        } catch {
          // Non-fatal so Firestore delete completes cleanly even if server Secrets are unset
        }
      }
    },
    [fsAlbumPhotos, fsAlbums, fsClubs, fsHomePrincipalPhoto, fsPageBanners, fsSettings, fsSlides]
  );

  const saveSiteSettings = useCallback(
    async (next: SiteSettings, partitionsToSave?: SiteSettingsPartitionKey[]) => {
      const email = requireVerifiedCmsEmail();
      if (!cmsInitialized) {
        await seedAllDefaults(next);
        return;
      }
      const prevSettings = fsSettings;
      const allKeys: SiteSettingsPartitionKey[] = [
        'contact',
        'principal',
        'editorial',
        'navigation',
        'main',
        'statistics',
        'sections',
      ];
      const targetKeys =
        partitionsToSave && partitionsToSave.length > 0
          ? allKeys.filter(
              (k) =>
                partitionsToSave.includes(k) || !existingSiteSettingsRef.current.has(k)
            )
          : allKeys;

      for (const docId of targetKeys) {
        const path = `siteSettings/${docId}`;
        const payload = serializeSiteSettingsPartition(docId, next, email);
        if (docId === 'statistics') {
          console.log('STATS PAYLOAD', JSON.stringify(payload));
        }
        try {
          await setDoc(doc(db, 'siteSettings', docId), payload);
          existingSiteSettingsRef.current.add(docId);
        } catch (err) {
          console.error(
            `Firestore write error for ${path}:`,
            err instanceof Error ? err.message : err,
            payload
          );
          handleFirestoreError(err, OperationType.WRITE, path, payload);
        }
      }

      if (targetKeys.includes('main')) {
        await syncMediaAssetRecord({
          meta: next.logoMedia,
          src: next.logoSrc,
          caption: { ta: next.nameTa, en: next.nameEn },
          alt: { ta: next.nameTa, en: next.nameEn },
          contextPath: 'siteSettings/main/logoSrc',
        });
        await syncMediaAssetRecord({
          meta: next.heroImageMedia,
          src: next.heroImage,
          caption: next.heroImageAlt,
          alt: next.heroImageAlt,
          contextPath: 'siteSettings/main/heroImage',
        });
        if (
          prevSettings?.logoSrc &&
          getRawCloudinaryUrl(prevSettings.logoSrc) !== getRawCloudinaryUrl(next.logoSrc)
        ) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: prevSettings.logoSrc, meta: prevSettings.logoMedia }],
            { settingField: 'logoSrc' }
          );
        }
        if (
          prevSettings?.heroImage &&
          getRawCloudinaryUrl(prevSettings.heroImage) !== getRawCloudinaryUrl(next.heroImage)
        ) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: prevSettings.heroImage, meta: prevSettings.heroImageMedia }],
            { settingField: 'heroImage' }
          );
        }
      }

      if (targetKeys.includes('principal')) {
        await syncMediaAssetRecord({
          meta: next.principalPortraitMedia,
          src: next.principalPortrait,
          caption: next.principalName,
          alt: next.principalName,
          contextPath: 'siteSettings/principal/principalPortrait',
        });
        if (next.staffGroupPhoto) {
          await syncMediaAssetRecord({
            meta: next.staffGroupPhotoMedia,
            src: next.staffGroupPhoto,
            caption: next.staffGroupCaption,
            alt: next.staffGroupCaption,
            contextPath: 'siteSettings/principal/staffGroupPhoto',
          });
        }
        if (
          prevSettings?.principalPortrait &&
          getRawCloudinaryUrl(prevSettings.principalPortrait) !==
            getRawCloudinaryUrl(next.principalPortrait)
        ) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: prevSettings.principalPortrait, meta: prevSettings.principalPortraitMedia }],
            { settingField: 'principalPortrait' }
          );
        }
        if (
          prevSettings?.staffGroupPhoto &&
          next.staffGroupPhoto &&
          getRawCloudinaryUrl(prevSettings.staffGroupPhoto) !==
            getRawCloudinaryUrl(next.staffGroupPhoto)
        ) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: prevSettings.staffGroupPhoto, meta: prevSettings.staffGroupPhotoMedia }],
            { settingField: 'staffGroupPhoto' }
          );
        }
      }
    },
    [cleanupUnusedCloudinaryAsset, cmsInitialized, fsSettings, seedAllDefaults, syncMediaAssetRecord]
  );

  const saveHomePrincipalPhoto = useCallback(
    async (imageSrc: string, media?: MediaAssetMeta) => {
      await ensureCmsReady();
      const path = `pageBanners/${HOME_PRINCIPAL_BANNER_ID}`;
      const prevHomePhoto = fsHomePrincipalPhoto;
      let payload: Record<string, unknown> | undefined;
      try {
        const validImageSrc = requireValidImageSrc(imageSrc);
        const cleanMedia = sanitizeMediaMeta(media, validImageSrc);
        const principalTitle = fsSettings?.principalName || DEFAULT_SITE_SETTINGS.principalName;
        const principalRole = fsSettings?.principalRole || DEFAULT_SITE_SETTINGS.principalRole;
        payload = stripUndefined({
          title: cleanLocalized(principalTitle, 300),
          description: cleanLocalized(principalRole, 1500),
          imageSrc: validImageSrc,
          ...(cleanMedia ? { media: cleanMedia } : {}),
          order: 99,
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'pageBanners', HOME_PRINCIPAL_BANNER_ID), payload);
        await syncMediaAssetRecord({
          meta: cleanMedia,
          src: validImageSrc,
          caption: principalTitle,
          alt: principalTitle,
          contextPath: path,
        });
        if (
          prevHomePhoto?.imageSrc &&
          getRawCloudinaryUrl(prevHomePhoto.imageSrc) !== getRawCloudinaryUrl(validImageSrc)
        ) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: prevHomePhoto.imageSrc, meta: prevHomePhoto.media }],
            { bannerId: HOME_PRINCIPAL_BANNER_ID }
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [cleanupUnusedCloudinaryAsset, ensureCmsReady, fsHomePrincipalPhoto, fsSettings, syncMediaAssetRecord]
  );

  const upsertPageBanner = useCallback(
    async (banner: PageBannerItem) => {
      await ensureCmsReady();
      const bannerId = sanitizeFirestoreId(banner.id, 'banner') as PageBannerKey;
      const path = `pageBanners/${bannerId}`;
      const prevBanner = fsPageBanners[bannerId];
      let payload: Record<string, unknown> | undefined;
      try {
        const validImageSrc = requireValidImageSrc(banner.imageSrc);
        const media = sanitizeMediaMeta(banner.media, validImageSrc);
        payload = stripUndefined({
          title: cleanLocalized(banner.title, 300),
          description: cleanLocalized(banner.description, 1500),
          imageSrc: validImageSrc,
          ...(media ? { media } : {}),
          order: toFiniteNumber(banner.order, 0),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'pageBanners', bannerId), payload);
        await syncMediaAssetRecord({
          meta: media,
          src: validImageSrc,
          caption: banner.title,
          alt: banner.title,
          contextPath: path,
        });
        if (
          prevBanner?.imageSrc &&
          getRawCloudinaryUrl(prevBanner.imageSrc) !== getRawCloudinaryUrl(validImageSrc)
        ) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: prevBanner.imageSrc, meta: prevBanner.media }],
            { bannerId }
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [cleanupUnusedCloudinaryAsset, ensureCmsReady, fsPageBanners, syncMediaAssetRecord]
  );

  const upsertSlide = useCallback(
    async (slide: Omit<SlidePhoto, 'id'> & { id?: string }) => {
      await ensureCmsReady();
      const id = sanitizeFirestoreId(slide.id, 'slide');
      const path = `slides/${id}`;
      const prevSlide = fsSlides.find((s) => s.id === id);
      let payload: Record<string, unknown> | undefined;
      try {
        const validSrc = requireValidImageSrc(slide.src);
        const media = sanitizeMediaMeta(slide.media, validSrc);
        payload = stripUndefined({
          src: validSrc,
          alt: cleanLocalized(slide.alt, 300),
          caption: cleanLocalized(slide.caption, 400),
          tag: cleanLocalized(slide.tag, 200),
          ...(media ? { media } : {}),
          order: toFiniteNumber(slide.order, slides.length),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'slides', id), payload);
        await syncMediaAssetRecord({
          meta: media,
          src: validSrc,
          caption: slide.caption,
          alt: slide.alt,
          contextPath: path,
        });
        if (prevSlide?.src && getRawCloudinaryUrl(prevSlide.src) !== getRawCloudinaryUrl(validSrc)) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: prevSlide.src, meta: prevSlide.media }],
            { slideId: id }
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [cleanupUnusedCloudinaryAsset, ensureCmsReady, fsSlides, slides.length, syncMediaAssetRecord]
  );

  const deleteSlide = useCallback(
    async (id: string) => {
      await ensureCmsReady();
      const path = `slides/${id}`;
      const existingSlide = fsSlides.find((s) => s.id === id);
      try {
        await deleteDoc(doc(db, 'slides', id));
        if (existingSlide) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: existingSlide.src, meta: existingSlide.media }],
            { slideId: id }
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [cleanupUnusedCloudinaryAsset, ensureCmsReady, fsSlides]
  );

  const upsertNotice = useCallback(
    async (notice: Omit<NoticeItem, 'id' | 'docId'> & { docId?: string }) => {
      await ensureCmsReady();
      const docId = sanitizeFirestoreId(notice.docId, 'notice', notice.title?.en || notice.slug);
      const slug = sanitizeSlugId(notice.slug, 'notice', notice.title?.en || notice.title?.ta || docId);
      const path = `notices/${docId}`;
      const rawParagraphs =
        Array.isArray(notice.paragraphs) && notice.paragraphs.length > 0
          ? notice.paragraphs
          : [notice.excerpt || notice.title];
      const payload = stripUndefined({
        slug,
        title: cleanLocalized(notice.title, 300),
        dateLabel: cleanLocalized(notice.dateLabel, 120),
        excerpt: cleanLocalized(notice.excerpt, 1500),
        paragraphs: rawParagraphs.slice(0, 20).map((p) => cleanLocalized(p, 5000)),
        isQuote: Boolean(notice.isQuote),
        order: toFiniteNumber(notice.order, 0),
        updatedAt: serverTimestamp(),
      });
      try {
        await setDoc(doc(db, 'notices', docId), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [ensureCmsReady]
  );

  const deleteNotice = useCallback(
    async (docId: string) => {
      await ensureCmsReady();
      const path = `notices/${docId}`;
      try {
        await deleteDoc(doc(db, 'notices', docId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [ensureCmsReady]
  );

  const upsertAlbum = useCallback(
    async (album: {
      docId?: string;
      slug?: string;
      title: LocalizedText;
      dateLabel: LocalizedText;
      coverSrc: string;
      coverMedia?: MediaAssetMeta;
      order: number;
    }): Promise<string> => {
      await ensureCmsReady();
      const docId = sanitizeFirestoreId(album.docId, 'album', album.title?.en);
      const slug = sanitizeSlugId(album.slug, 'album', album.title?.en || docId);
      const path = `albums/${docId}`;
      const prevAlbum = fsAlbums.find((a) => (a.docId || String(a.id)) === docId);
      let payload: Record<string, unknown> | undefined;
      try {
        const validCoverSrc = requireValidImageSrc(album.coverSrc);
        const coverMedia = sanitizeMediaMeta(album.coverMedia, validCoverSrc);
        payload = stripUndefined({
          slug,
          title: cleanLocalized(album.title, 300),
          dateLabel: cleanLocalized(album.dateLabel, 120),
          coverSrc: validCoverSrc,
          ...(coverMedia ? { coverMedia } : {}),
          order: toFiniteNumber(album.order, 0),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'albums', docId), payload);
        await syncMediaAssetRecord({
          meta: coverMedia,
          src: validCoverSrc,
          caption: album.title,
          alt: album.title,
          contextPath: path,
        });
        if (
          prevAlbum?.coverSrc &&
          getRawCloudinaryUrl(prevAlbum.coverSrc) !== getRawCloudinaryUrl(validCoverSrc)
        ) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: prevAlbum.coverSrc, meta: prevAlbum.coverMedia }],
            { albumId: docId }
          );
        }
        return docId;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [cleanupUnusedCloudinaryAsset, ensureCmsReady, fsAlbums, syncMediaAssetRecord]
  );

  const deleteAlbum = useCallback(
    async (albumDocId: string) => {
      await ensureCmsReady();
      const targetAlbum = fsAlbums.find((a) => (a.docId || String(a.id)) === albumDocId);
      const photosToDelete = fsAlbumPhotos.filter((p) => p.albumId === albumDocId);
      for (let i = 0; i < photosToDelete.length; i += 5) {
        const chunk = photosToDelete.slice(i, i + 5);
        const photoBatch = writeBatch(db);
        chunk.forEach((p) => photoBatch.delete(doc(db, 'albumPhotos', p.id)));
        try {
          await photoBatch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `albumPhotos/${albumDocId}#${Math.floor(i / 5)}`);
        }
      }
      const path = `albums/${albumDocId}`;
      try {
        await deleteDoc(doc(db, 'albums', albumDocId));
        void cleanupUnusedCloudinaryAsset(
          [
            ...(targetAlbum ? [{ url: targetAlbum.coverSrc, meta: targetAlbum.coverMedia }] : []),
            ...photosToDelete.map((p) => ({ url: p.src, meta: p.media })),
          ],
          { albumId: albumDocId }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [cleanupUnusedCloudinaryAsset, ensureCmsReady, fsAlbumPhotos, fsAlbums]
  );

  const addAlbumPhoto = useCallback(
    async (
      albumDocId: string,
      photo: {
        src: string;
        alt: LocalizedText;
        caption: LocalizedText;
        media?: MediaAssetMeta;
        order: number;
      }
    ) => {
      await ensureCmsReady();
      const safeAlbumId = sanitizeFirestoreId(albumDocId, 'album');
      const id = makeSafeId('photo');
      const path = `albumPhotos/${id}`;
      let payload: Record<string, unknown> | undefined;
      try {
        const validSrc = requireValidImageSrc(photo.src);
        const media = sanitizeMediaMeta(photo.media, validSrc);
        const albumRef = doc(db, 'albums', safeAlbumId);
        const albumSnap = await getDoc(albumRef);
        if (!albumSnap.exists()) {
          const matching = albums.find((a) => (a.docId || String(a.id)) === safeAlbumId);
          if (matching) {
            const coverMedia = sanitizeMediaMeta(matching.coverMedia, matching.coverSrc);
            const albumPayload = stripUndefined({
              slug: sanitizeSlugId(matching.slug, 'album', matching.title?.en || safeAlbumId),
              title: cleanLocalized(matching.title, 300),
              dateLabel: cleanLocalized(matching.dateLabel, 120),
              coverSrc: requireValidImageSrc(matching.coverSrc, validSrc),
              ...(coverMedia ? { coverMedia } : {}),
              order: toFiniteNumber(matching.order, 0),
              updatedAt: serverTimestamp(),
            });
            await setDoc(albumRef, albumPayload);
          }
        }
        payload = stripUndefined({
          albumId: safeAlbumId,
          src: validSrc,
          alt: cleanLocalized(photo.alt, 300),
          caption: cleanLocalized(photo.caption, 400),
          ...(media ? { media } : {}),
          order: toFiniteNumber(photo.order, 0),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'albumPhotos', id), payload);
        await syncMediaAssetRecord({
          meta: media,
          src: validSrc,
          caption: photo.caption,
          alt: photo.alt,
          contextPath: `albums/${safeAlbumId}/${id}`,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path, payload);
      }
    },
    [albums, ensureCmsReady, syncMediaAssetRecord]
  );

  const updateAlbumPhoto = useCallback(
    async (photo: PhotoItem & { albumId: string }) => {
      await ensureCmsReady();
      const photoId = sanitizeFirestoreId(photo.id, 'photo');
      const albumId = sanitizeFirestoreId(photo.albumId, 'album');
      const path = `albumPhotos/${photoId}`;
      const prevPhoto = fsAlbumPhotos.find((p) => p.id === photoId);
      let payload: Record<string, unknown> | undefined;
      try {
        const validSrc = requireValidImageSrc(photo.src);
        const media = sanitizeMediaMeta(photo.media, validSrc);
        payload = stripUndefined({
          albumId,
          src: validSrc,
          alt: cleanLocalized(photo.alt, 300),
          caption: cleanLocalized(photo.caption, 400),
          ...(media ? { media } : {}),
          order: toFiniteNumber(photo.order, 0),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'albumPhotos', photoId), payload);
        await syncMediaAssetRecord({
          meta: media,
          src: validSrc,
          caption: photo.caption,
          alt: photo.alt,
          contextPath: `albums/${albumId}/${photoId}`,
        });
        if (prevPhoto?.src && getRawCloudinaryUrl(prevPhoto.src) !== getRawCloudinaryUrl(validSrc)) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: prevPhoto.src, meta: prevPhoto.media }],
            { albumPhotoId: photoId }
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path, payload);
      }
    },
    [cleanupUnusedCloudinaryAsset, ensureCmsReady, fsAlbumPhotos, syncMediaAssetRecord]
  );

  const deleteAlbumPhoto = useCallback(
    async (photoId: string) => {
      await ensureCmsReady();
      const path = `albumPhotos/${photoId}`;
      const existingPhoto = fsAlbumPhotos.find((p) => p.id === photoId);
      try {
        await deleteDoc(doc(db, 'albumPhotos', photoId));
        if (existingPhoto) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: existingPhoto.src, meta: existingPhoto.media }],
            { albumPhotoId: photoId }
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [cleanupUnusedCloudinaryAsset, ensureCmsReady, fsAlbumPhotos]
  );

  const upsertStaff = useCallback(
    async (member: StaffMember & { category: 'teaching' | 'non-academic' }) => {
      await ensureCmsReady();
      const id = sanitizeFirestoreId(member.id, 'staff', member.name);
      const path = `staff/${id}`;
      const payload = stripUndefined({
        category: member.category === 'non-academic' ? 'non-academic' : 'teaching',
        name: truncateUtf8(asString(member.name).trim(), 200) || '—',
        role: member.role ? cleanLocalized(member.role, 200) : { ta: '', en: '' },
        qualifications: truncateUtf8(asString(member.qualifications).trim(), 300),
        order: toFiniteNumber(member.order, fsStaff.length),
      });
      try {
        await setDoc(doc(db, 'staff', id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [ensureCmsReady, fsStaff.length]
  );

  const deleteStaff = useCallback(
    async (id: string) => {
      await ensureCmsReady();
      const path = `staff/${id}`;
      try {
        await deleteDoc(doc(db, 'staff', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [ensureCmsReady]
  );

  const upsertDeputyPrincipal = useCallback(
    async (row: DeputyPrincipal) => {
      await ensureCmsReady();
      const id = sanitizeFirestoreId(row.id, 'deputy', row.name);
      const path = `deputyPrincipals/${id}`;
      const payload = stripUndefined({
        name: truncateUtf8(asString(row.name).trim(), 200) || '—',
        role: cleanLocalized(row.role, 200),
        order: toFiniteNumber(row.order, deputyPrincipals.length),
      });
      try {
        await setDoc(doc(db, 'deputyPrincipals', id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [ensureCmsReady, deputyPrincipals.length]
  );

  const deleteDeputyPrincipal = useCallback(
    async (id: string) => {
      await ensureCmsReady();
      const path = `deputyPrincipals/${id}`;
      try {
        await deleteDoc(doc(db, 'deputyPrincipals', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [ensureCmsReady]
  );

  const upsertPastPrincipal = useCallback(
    async (row: PastPrincipal) => {
      await ensureCmsReady();
      const id = sanitizeFirestoreId(row.id, 'past');
      const path = `pastPrincipals/${id}`;
      const payload = stripUndefined({
        period: cleanLocalized(row.period, 120),
        name: cleanLocalized(row.name, 300),
        order: toFiniteNumber(row.order, pastPrincipals.length),
      });
      try {
        await setDoc(doc(db, 'pastPrincipals', id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [ensureCmsReady, pastPrincipals.length]
  );

  const deletePastPrincipal = useCallback(
    async (id: string) => {
      await ensureCmsReady();
      const path = `pastPrincipals/${id}`;
      try {
        await deleteDoc(doc(db, 'pastPrincipals', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [ensureCmsReady]
  );

  const upsertMilestone = useCallback(
    async (item: HistoryMilestone) => {
      await ensureCmsReady();
      const id = sanitizeFirestoreId(item.id, 'ms', item.year);
      const path = `historyMilestones/${id}`;
      const payload = stripUndefined({
        year: truncateUtf8(asString(item.year).trim(), 40) || '—',
        description: cleanLocalized(item.description, 2000),
        order: toFiniteNumber(item.order, historyMilestones.length),
      });
      try {
        await setDoc(doc(db, 'historyMilestones', id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [ensureCmsReady, historyMilestones.length]
  );

  const deleteMilestone = useCallback(
    async (id: string) => {
      await ensureCmsReady();
      const path = `historyMilestones/${id}`;
      try {
        await deleteDoc(doc(db, 'historyMilestones', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [ensureCmsReady]
  );

  const upsertPrefect = useCallback(
    async (item: PrefectRow) => {
      await ensureCmsReady();
      const id = sanitizeFirestoreId(item.id, 'prefect');
      const path = `prefects/${id}`;
      const payload = stripUndefined({
        role: cleanLocalized(item.role, 200),
        name: truncateUtf8(asString(item.name).trim(), 200) || '—',
        grade: truncateUtf8(asString(item.grade).trim(), 40) || '—',
        order: toFiniteNumber(item.order, prefects.length),
      });
      try {
        await setDoc(doc(db, 'prefects', id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [ensureCmsReady, prefects.length]
  );

  const deletePrefect = useCallback(
    async (id: string) => {
      await ensureCmsReady();
      const path = `prefects/${id}`;
      try {
        await deleteDoc(doc(db, 'prefects', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [ensureCmsReady]
  );

  const upsertClub = useCallback(
    async (club: ClubInfo) => {
      await ensureCmsReady();
      const id = sanitizeFirestoreId(club.id, 'club', club.name?.en);
      const path = `clubs/${id}`;
      const orderNum = toFiniteNumber(club.order, clubs.length);
      const prevClub = fsClubs.find((c) => c.id === id);
      let payload: Record<string, unknown> | undefined;
      try {
        const coverSrc = requireValidImageSrc(club.coverSrc, getDefaultClubCover(orderNum));
        const coverMedia = sanitizeMediaMeta(club.coverMedia, coverSrc);
        payload = stripUndefined({
          name: cleanLocalized(club.name, 250),
          teacherInCharge: cleanLocalized(club.teacherInCharge, 1000),
          coverSrc,
          ...(coverMedia ? { coverMedia } : {}),
          members: (Array.isArray(club.members) ? club.members : [])
            .slice(0, 30)
            .map((m) => cleanLocalized(m, 400)),
          order: orderNum,
        });
        await setDoc(doc(db, 'clubs', id), payload);
        await syncMediaAssetRecord({
          meta: coverMedia,
          src: coverSrc,
          caption: club.name,
          alt: club.name,
          contextPath: path,
        });
        if (
          prevClub?.coverSrc &&
          getRawCloudinaryUrl(prevClub.coverSrc) !== getRawCloudinaryUrl(coverSrc)
        ) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: prevClub.coverSrc, meta: prevClub.coverMedia }],
            { clubId: id }
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [cleanupUnusedCloudinaryAsset, clubs.length, ensureCmsReady, fsClubs, syncMediaAssetRecord]
  );

  const deleteClub = useCallback(
    async (id: string) => {
      await ensureCmsReady();
      const path = `clubs/${id}`;
      const existingClub = fsClubs.find((c) => c.id === id);
      try {
        await deleteDoc(doc(db, 'clubs', id));
        if (existingClub) {
          void cleanupUnusedCloudinaryAsset(
            [{ url: existingClub.coverSrc, meta: existingClub.coverMedia }],
            { clubId: id }
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [cleanupUnusedCloudinaryAsset, ensureCmsReady, fsClubs]
  );

  const upsertParliamentMember = useCallback(
    async (item: { id?: string; title: LocalizedText; order: number }) => {
      await ensureCmsReady();
      const id = sanitizeFirestoreId(item.id, 'parl');
      const path = `parliament/${id}`;
      const payload = stripUndefined({
        title: cleanLocalized(item.title, 400),
        order: toFiniteNumber(item.order, parliamentExecutive.length),
      });
      try {
        await setDoc(doc(db, 'parliament', id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [ensureCmsReady, parliamentExecutive.length]
  );

  const deleteParliamentMember = useCallback(
    async (id: string) => {
      await ensureCmsReady();
      const path = `parliament/${id}`;
      try {
        await deleteDoc(doc(db, 'parliament', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [ensureCmsReady]
  );

  const upsertSportAchievement = useCallback(
    async (item: SportsAchievement) => {
      await ensureCmsReady();
      const id = sanitizeFirestoreId(item.id, 'sport');
      const path = `sports/${id}`;
      const payload = stripUndefined({
        ageGroup: cleanLocalized(item.ageGroup, 120),
        studentName: cleanLocalized(item.studentName, 200),
        event: cleanLocalized(item.event, 200),
        place: cleanLocalized(item.place, 120),
        order: toFiniteNumber(item.order, sportsAchievements.length),
      });
      try {
        await setDoc(doc(db, 'sports', id), payload);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path, payload);
      }
    },
    [ensureCmsReady, sportsAchievements.length]
  );

  const deleteSportAchievement = useCallback(
    async (id: string) => {
      await ensureCmsReady();
      const path = `sports/${id}`;
      try {
        await deleteDoc(doc(db, 'sports', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [ensureCmsReady]
  );

  const addAuthorizedTeacher = useCallback(async (email: string, name: string) => {
    const actorEmail = requireVerifiedCmsEmail();
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 200) {
      throw new Error('Please enter a valid Google email address.');
    }
    const path = `authorizedTeachers/${cleanEmail}`;
    let payload: Record<string, unknown> | undefined;
    let isUpdate = false;
    try {
      const ref = doc(db, 'authorizedTeachers', cleanEmail);
      const existingSnap = await getDoc(ref);
      const cleanName = truncateUtf8(name.trim(), 200) || cleanEmail;
      if (existingSnap.exists()) {
        isUpdate = true;
        payload = { name: cleanName };
        await updateDoc(ref, payload);
      } else {
        payload = {
          email: cleanEmail,
          name: cleanName,
          addedBy: truncateUtf8(actorEmail, 200),
          createdAt: serverTimestamp(),
        };
        await setDoc(ref, payload);
      }
    } catch (err) {
      handleFirestoreError(err, isUpdate ? OperationType.UPDATE : OperationType.CREATE, path, payload);
    }
  }, []);

  const removeAuthorizedTeacher = useCallback(async (emailKey: string) => {
    requireVerifiedCmsEmail();
    const cleanKey = emailKey.trim().toLowerCase();
    if (cleanKey === OWNER_ADMIN_EMAIL) {
      throw new Error('The primary school website administrator cannot be removed.');
    }
    const path = `authorizedTeachers/${cleanKey}`;
    try {
      await deleteDoc(doc(db, 'authorizedTeachers', cleanKey));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }, []);

  return (
    <SchoolContentContext.Provider
      value={{
        settings,
        homePrincipalPhoto,
        homePrincipalPhotoMedia,
        pageBanners,
        slides,
        notices,
        albums,
        teachingStaff,
        nonAcademicStaff,
        deputyPrincipals,
        pastPrincipals,
        historyMilestones,
        prefects,
        clubs,
        parliamentExecutive,
        sportsAchievements,
        authorizedTeachers,
        mediaAssets,
        cmsInitialized,
        isLoadingContent,
        firestorePermissionDenied,
        user,
        authLoading,
        isAuthorizedTeacher,
        isOwnerAdmin,
        signInWithGoogle,
        signOutUser,
        seedDatabaseWithDefaults,
        restoreDefaultPhotos,
        restoreDefaultBanners,
        saveSiteSettings,
        saveHomePrincipalPhoto,
        upsertPageBanner,
        upsertSlide,
        deleteSlide,
        upsertNotice,
        deleteNotice,
        upsertAlbum,
        deleteAlbum,
        addAlbumPhoto,
        updateAlbumPhoto,
        deleteAlbumPhoto,
        upsertStaff,
        deleteStaff,
        upsertDeputyPrincipal,
        deleteDeputyPrincipal,
        upsertPastPrincipal,
        deletePastPrincipal,
        upsertMilestone,
        deleteMilestone,
        upsertPrefect,
        deletePrefect,
        upsertClub,
        deleteClub,
        upsertParliamentMember,
        deleteParliamentMember,
        upsertSportAchievement,
        deleteSportAchievement,
        addAuthorizedTeacher,
        removeAuthorizedTeacher,
      }}
    >
      {children}
    </SchoolContentContext.Provider>
  );
}

export function useSchoolContent(): SchoolContentContextValue {
  const ctx = useContext(SchoolContentContext);
  if (!ctx) {
    throw new Error('useSchoolContent must be used within SchoolContentProvider');
  }
  return ctx;
}
