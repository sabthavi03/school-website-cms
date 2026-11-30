export type Language = 'ta' | 'en';
export type ThemeMode = 'light' | 'dark';

export interface LocalizedText {
  ta: string;
  en: string;
}

export interface NavItem {
  label: LocalizedText;
  path: string;
}

export interface SchoolStat {
  value: LocalizedText;
  label: LocalizedText;
}

export type MediaProvider = 'cloudinary' | 'firebase' | 'legacy';

export interface MediaAssetMeta {
  provider: MediaProvider;
  publicId: string;
  assetId: string;
  secureUrl: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
  folder?: string;
  originalFilename?: string;
}

export interface MediaAssetRecord extends MediaAssetMeta {
  id: string;
  resourceType?: string;
  caption: LocalizedText;
  alt: LocalizedText;
  contextPath: string;
  uploadedByUid: string;
}

export interface SlidePhoto {
  id: string;
  src: string;
  alt: LocalizedText;
  caption: LocalizedText;
  tag: LocalizedText;
  media?: MediaAssetMeta;
  order?: number;
}

export interface NoticeItem {
  id: number | string;
  docId?: string;
  slug: string;
  title: LocalizedText;
  dateLabel: LocalizedText;
  excerpt: LocalizedText;
  paragraphs: LocalizedText[];
  isQuote?: boolean;
  order?: number;
}

export interface StaffMember {
  id?: string;
  category?: 'teaching' | 'non-academic';
  name: string;
  role?: LocalizedText;
  qualifications: string;
  order?: number;
}

export interface DeputyPrincipal {
  id?: string;
  name: string;
  role: LocalizedText;
  order?: number;
}

export interface PastPrincipal {
  id?: string;
  period: LocalizedText;
  name: LocalizedText;
  order?: number;
}

export interface HistoryMilestone {
  id?: string;
  year: string;
  description: LocalizedText;
  order?: number;
}

export interface AnthemSection {
  title: LocalizedText;
  lines: LocalizedText[];
}

export interface PrefectRow {
  id?: string;
  role: LocalizedText;
  name: string;
  grade: string;
  order?: number;
}

export interface ClubInfo {
  id?: string;
  name: LocalizedText;
  teacherInCharge: LocalizedText;
  coverSrc?: string;
  coverMedia?: MediaAssetMeta;
  members: LocalizedText[];
  order?: number;
}

export interface ParliamentMember {
  id: string;
  title: LocalizedText;
  order?: number;
}

export interface SportsAchievement {
  id?: string;
  ageGroup: LocalizedText;
  studentName: LocalizedText;
  event: LocalizedText;
  place: LocalizedText;
  order?: number;
}

export interface PhotoItem {
  id: string;
  albumId?: string;
  src: string;
  alt: LocalizedText;
  caption: LocalizedText;
  media?: MediaAssetMeta;
  order?: number;
}

export interface GalleryAlbum {
  id: number | string;
  docId?: string;
  slug: string;
  title: LocalizedText;
  dateLabel: LocalizedText;
  coverSrc: string;
  coverMedia?: MediaAssetMeta;
  photos: PhotoItem[];
  order?: number;
}

export type PageBannerKey =
  | 'about'
  | 'administration'
  | 'students'
  | 'extra-curricular'
  | 'gallery'
  | 'notices'
  | 'contact';

export interface PageBannerItem {
  id: PageBannerKey;
  title: LocalizedText;
  description: LocalizedText;
  imageSrc: string;
  media?: MediaAssetMeta;
  order: number;
}

export interface SiteSettings {
  nameTa: string;
  nameEn: string;
  establishedYear: string;
  establishedSubtitle: LocalizedText;
  founder: LocalizedText;
  motto: LocalizedText;
  mottoPlain: LocalizedText;
  portalBadge: LocalizedText;
  heroImage: string;
  heroImageMedia?: MediaAssetMeta;
  heroImageAlt: LocalizedText;
  heroDescription: LocalizedText;
  heroPrimaryCtaLabel: LocalizedText;
  heroSecondaryCtaLabel: LocalizedText;
  missionTitle: LocalizedText;
  missionStatement: LocalizedText;
  visionTitle: LocalizedText;
  visionStatement: LocalizedText;
  welcomeHeading: LocalizedText;
  welcomeBody: LocalizedText;
  recentNoticesEyebrow: LocalizedText;
  recentNoticesTitle: LocalizedText;
  principalMessageHeading: LocalizedText;
  principalMessageQuote: LocalizedText;
  principalMessageCite: LocalizedText;
  principalPortrait: string;
  principalPortraitMedia?: MediaAssetMeta;
  staffGroupPhoto?: string;
  staffGroupPhotoMedia?: MediaAssetMeta;
  staffGroupCaption: LocalizedText;
  principalName: LocalizedText;
  principalRole: LocalizedText;
  principalQualifications: string;
  principalParagraphs: LocalizedText[];
  phone: string;
  email: string;
  facebookUrl: string;
  locationShort: LocalizedText;
  locationFull: LocalizedText;
  officeHours: LocalizedText;
  mapsQuery: string;
  contactIntro: LocalizedText;
  footerTagline: LocalizedText;
  copyright: LocalizedText;
  logoSrc: string;
  logoMedia?: MediaAssetMeta;
  stats: SchoolStat[];
  historyIntro: LocalizedText[];
  collegeAnthem: AnthemSection[];
  studentCodeTitle: LocalizedText;
  studentCodeNote: LocalizedText;
  sportsCoachInfo: LocalizedText;
  navLabels: Record<string, LocalizedText>;
  // Statistics & Performance Bento (siteSettings/statistics)
  impactEyebrow: LocalizedText;
  impactTitle: LocalizedText;
  impactCards: ImpactCardConfig[];
  bentoEyebrow: LocalizedText;
  bentoTitle: LocalizedText;
  bentoSubtitle: LocalizedText;
  alCardTitle: LocalizedText;
  olCardTitle: LocalizedText;
  olCardNote: LocalizedText;
  qualityCardTitle: LocalizedText;
  alPassRates: ExamPassRate[];
  olPassRates: ExamPassRate[];
  qualityIndicators: QualityIndicatorYear[];
  // Section Headings, Labels & Guidelines (siteSettings/sections)
  topBarStaffLabel: LocalizedText;
  searchPlaceholder: LocalizedText;
  welcomeEyebrow: LocalizedText;
  welcomeCtaLabel: LocalizedText;
  mottoLabel: LocalizedText;
  viewAllNoticesLabel: LocalizedText;
  footerContactHeading: LocalizedText;
  aboutHistoryHeading: LocalizedText;
  aboutMilestonesHeading: LocalizedText;
  aboutAtAGlanceHeading: LocalizedText;
  aboutVisionEyebrow: LocalizedText;
  aboutMissionEyebrow: LocalizedText;
  aboutMottoEyebrow: LocalizedText;
  aboutAnthemEyebrow: LocalizedText;
  aboutAnthemHeading: LocalizedText;
  principalDeskEyebrow: LocalizedText;
  deputiesHeading: LocalizedText;
  pastPrincipalsHeading: LocalizedText;
  teachingStaffHeading: LocalizedText;
  nonAcademicHeading: LocalizedText;
  clubsHeading: LocalizedText;
  parliamentEyebrow: LocalizedText;
  parliamentHeading: LocalizedText;
  parliamentBoardLabel: LocalizedText;
  sportsHeading: LocalizedText;
  contactSectionHeading: LocalizedText;
  studentConductRules: LocalizedText[];
}

export interface AuthorizedTeacher {
  emailKey: string;
  email: string;
  name: string;
  addedBy: string;
}

export type ImpactAutoSource = 'none' | 'teachers' | 'legacy' | 'quality';

export interface ImpactCardConfig {
  id: string;
  value: number;
  suffix: string;
  autoSource: ImpactAutoSource;
  label: LocalizedText;
  detail: LocalizedText;
}

export interface ExamPassRate {
  year: string;
  passRate: number;
  highlight: LocalizedText;
}

export interface QualityIndicatorYear {
  year: string;
  overallScore: number;
  band: LocalizedText;
}

