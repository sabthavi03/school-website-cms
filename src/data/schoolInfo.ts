import logoImg from '../assets/images/logo.jpg';
import slide1 from '../assets/images/IMG_5676-scaled.jpeg';
import slide2 from '../assets/images/IMG_5675-scaled.jpeg';
import slide3 from '../assets/images/IMG_5674.jpeg';
import slide4 from '../assets/images/IMG_5673-scaled.jpeg';
import slide5 from '../assets/images/IMG_5672.jpeg';
import slide6 from '../assets/images/IMG_5671.jpeg';
import { PageBannerItem, PageBannerKey, SchoolStat, SlidePhoto } from '../types/school';
import { PAGE_HERO_IMAGES } from '../utils/campusAssets';

const DEFAULT_CONTACT_PHONE = import.meta.env.VITE_CONTACT_PHONE || '+94 00 000 0000';
const DEFAULT_CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || 'contact@example.com';

export const SCHOOL_INFO = {
  nameTa: 'கோண்டாவில் இந்துக் கல்லூரி',
  nameEn: 'Kondavil Hindu College',
  establishedYear: '1878',
  establishedSubtitle: {
    ta: 'நிறுவப்பட்டது 1878',
    en: 'Est. 1878 · Jaffna, Sri Lanka',
  },
  founder: {
    ta: 'வெங்கடாசல ஐயர்',
    en: 'Venkatachala Iyer',
  },
  motto: {
    ta: '“கல்வி அழகே அழகு”',
    en: '“கல்வி அழகே அழகு”',
  },
  mottoPlain: {
    ta: 'கல்வி அழகே அழகு',
    en: 'கல்வி அழகே அழகு',
  },
  portalBadge: {
    ta: 'அதிகாரப்பூர்வ கல்லூரி தளம்',
    en: 'Official College Portal',
  },
  // CMS-configurable hero background image
  heroImage: slide1,
  heroImageAlt: {
    ta: 'கோண்டாவில் இந்துக் கல்லூரி பிரதான வளாகம்',
    en: 'Kondavil Hindu College Main Campus',
  },
  heroDescription: {
    ta: 'கோண்டாவில் இந்துக் கல்லூரி மாணவர்களை சிறந்த சிந்தனையாளர்களாகவும், நெறிமுறைத் தலைவர்களாகவும் உருவாக்குவதில் பல தசாப்தங்களாகச் செயற்பட்டு வருகிறது.',
    en: 'For nearly a century and a half, Kondavil Hindu College has shaped discerning thinkers, ethical leaders, and community minded citizens.',
  },
  heroPrimaryCtaLabel: {
    ta: 'எமது வரலாறு & தொலைநோக்கு',
    en: 'Heritage & Mission',
  },
  heroSecondaryCtaLabel: {
    ta: 'அறிவித்தல்கள்',
    en: 'School Notices',
  },
  missionTitle: {
    ta: 'பணிக்கூற்று',
    en: 'Our Mission',
  },
  missionStatement: {
    ta: 'பாடசாலை வளங்களை உத்தம அளவில் பயன்படுத்தி தேசிய கல்வி இலக்கினை அடையும் வகையில் கலைத்திட்டங்களை வினைத்திறனுடன் நடைமுறைப்படுத்தி, பண்புத்தர விருத்தியை மையப்படுத்திய கல்வி முகாமைத்துவ செயலொழுங்கின் ஊடாக தரமான கல்வியை வழங்கி தரமான வாழ்க்கைக்குரிய அறிவார்ந்த சமூகத்தை உருவாக்க உழைத்தல்.',
    en: 'To deliver quality education that builds a discerning, resilient society by making optimal use of school resources, executing the national curriculum effectively, and upholding quality-centered educational leadership toward national development goals.',
  },
  visionTitle: {
    ta: 'தூரநோக்கு',
    en: 'Our Vision',
  },
  visionStatement: {
    ta: 'தேசியக்கல்வி இலக்குகளை அடையக்கூடியதும் தேர்ச்சிகளை அடிப்படையாகக் கொண்டதுமான கல்விச் செயற்பாடுகள் ஊடாக தரமான சமூகம்.',
    en: 'A quality society achieved through competency-based educational activities capable of attaining national education goals.',
  },
  phone: DEFAULT_CONTACT_PHONE,
  email: DEFAULT_CONTACT_EMAIL,
  facebookUrl: 'https://www.facebook.com/search/top?q=Kondavil%20Hindu%20College',
  locationShort: {
    ta: 'கோண்டாவில், யாழ்ப்பாணம்',
    en: 'Kondavil, Jaffna',
  },
  locationFull: {
    ta: 'கோண்டாவில், யாழ்ப்பாணம், இலங்கை',
    en: 'Kondavil, Jaffna, Sri Lanka',
  },
  officeHours: {
    ta: 'திங்கள் - வெள்ளி: காலை 7:30 – பிற்பகல் 1:30',
    en: 'Monday – Friday: 7:30 AM – 1:30 PM',
  },
  mapsQuery: 'Kondavil Hindu College, Jaffna, Sri Lanka',
  contactIntro: {
    ta: 'மேலதிக விபரங்களுக்கு கல்லூரி அலுவலகத்தைத் தொடர்பு கொள்ளவும். பாடசாலை நேரங்களில் பெற்றோர் அதிபரைச் சந்திக்க முன்கூட்டியே நேரம் பெற்றுக்கொள்ளவும்.',
    en: 'Please reach out to the College Office for inquiries, admissions, or transcripts. Parents wishing to meet the Principal during school hours are kindly requested to schedule an appointment in advance.',
  },
  footerTagline: {
    ta: '1878 முதல் கல்விச் சிறப்பு, ஒழுக்கம், தலைமைத்துவம் ஆகியவற்றை வளர்த்து வருகிறது. “கல்வி அழகே அழகு”',
    en: 'Nurturing academic excellence, character, and leadership since 1878. “Learning is the True Ornament.”',
  },
  copyright: {
    ta: '© 2026 கோண்டாவில் இந்துக் கல்லூரி. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
    en: '© 2026 Kondavil Hindu College. All rights reserved.',
  },
  logoSrc: logoImg,
  welcomeHeading: {
    ta: 'எமது கல்லூரிக்கு வரவேற்கிறோம்',
    en: 'Welcome to Kondavil Hindu College',
  },
  welcomeBody: {
    ta: 'யா/கோண்டாவில் இந்துக் கல்லூரி மாணவர்களை அறிவிலும் ஒழுக்கத்திலும் சிறந்தவர்களாக உருவாக்கும் நோக்குடன் பல தலைமுறைகளாகச் சேவையாற்றி வருகிறது. கல்வியுடன் சமய, கலை, விளையாட்டுத் துறைகளிலும் எமது மாணவர்கள் சிறந்து விளங்குகின்றனர்.',
    en: 'J/Kondavil Hindu College has served generations of students in the northern peninsula, uniting strong academic foundations with spiritual heritage, the arts, and competitive athletics.',
  },
  recentNoticesEyebrow: {
    ta: 'சமீபத்திய தகவல்கள்',
    en: 'Latest Updates',
  },
  recentNoticesTitle: {
    ta: 'அறிவித்தல்கள்',
    en: 'Recent Notices',
  },
  staffGroupCaption: {
    ta: 'கோண்டாவில் இந்துக் கல்லூரி ஆசிரியர் மற்றும் கல்விசாரா ஊழியர் குழாம்',
    en: 'Kondavil Hindu College Academic & Non-Academic Staff',
  },
  studentCodeTitle: {
    ta: 'மாணவர் ஒழுக்கக் கோவை',
    en: 'Student Code of Conduct',
  },
  principalMessageHeading: {
    ta: 'அதிபர் உள்ளத்தில் இருந்து',
    en: 'From the Principal’s heart',
  },
  principalMessageQuote: {
    ta: '',
    en: '',
  },
  principalMessageCite: {
    ta: 'அதிபர், கோண்டாவில் இந்துக் கல்லூரி',
    en: 'The Principal, Kondavil Hindu College',
  },
};

export const SCHOOL_STATS: SchoolStat[] = [
  {
    value: { ta: '1878', en: '1878' },
    label: { ta: 'நிறுவப்பட்ட ஆண்டு', en: 'Year Founded' },
  },
  {
    value: { ta: DEFAULT_CONTACT_PHONE, en: DEFAULT_CONTACT_PHONE },
    label: { ta: 'தொலைபேசி எண்', en: 'College Office' },
  },
  {
    value: { ta: 'யாழ்ப்பாணம்', en: 'Jaffna' },
    label: { ta: 'அமைவிடம்', en: 'Location' },
  },
  {
    value: { ta: '100%', en: '100%' },
    label: { ta: 'பாரம்பரியம்', en: 'Heritage & Integrity' },
  },
];

// CMS-configurable homepage slideshow photographs
export const CAMPUS_SLIDES: SlidePhoto[] = [
  {
    id: 'slide-1',
    src: slide1,
    alt: {
      ta: 'கோண்டாவில் இந்துக் கல்லூரி வளாகம் - படம் 1',
      en: 'Kondavil Hindu College Main Grounds',
    },
    caption: {
      ta: 'கோண்டாவில் இந்துக் கல்லூரி — பிரதான வளாகத் தோற்றம்',
      en: 'Main Campus Facade & Grounds',
    },
    tag: { ta: 'பிரதான வளாகம்', en: 'Main Campus' },
  },
  {
    id: 'slide-2',
    src: slide2,
    alt: {
      ta: 'கோண்டாவில் இந்துக் கல்லூரி வளாகம் - படம் 2',
      en: 'Academic Wing and Learning Environment',
    },
    caption: {
      ta: 'மாணவர்களுக்கான கற்றல் சூழல் மற்றும் கட்டடத் தொகுதி',
      en: 'Academic Wing & Student Learning Courtyard',
    },
    tag: { ta: 'கற்றல் தொகுதி', en: 'Academic Wing' },
  },
  {
    id: 'slide-3',
    src: slide3,
    alt: {
      ta: 'கோண்டாவில் இந்துக் கல்லூரி வளாகம் - படம் 3',
      en: 'Morning Assembly and Cultural Observances',
    },
    caption: {
      ta: 'கல்லூரி பிரார்த்தனை மற்றும் பண்பாட்டு நிகழ்வுகள்',
      en: 'College Prayer Hall & Cultural Traditions',
    },
    tag: { ta: 'பண்பாட்டு மன்றம்', en: 'Cultural Hall' },
  },
  {
    id: 'slide-4',
    src: slide4,
    alt: {
      ta: 'கோண்டாவில் இந்துக் கல்லூரி வளாகம் - படம் 4',
      en: 'Campus Heritage Architecture',
    },
    caption: {
      ta: 'வளாகச் சூழல் மற்றும் கல்விப் பாரம்பரியம்',
      en: 'Campus Surroundings & Century-Old Heritage',
    },
    tag: { ta: 'பாரம்பரியம்', en: 'Heritage' },
  },
  {
    id: 'slide-5',
    src: slide5,
    alt: {
      ta: 'கோண்டாவில் இந்துக் கல்லூரி வளாகம் - படம் 5',
      en: 'Co-Curricular and Athletics Grounds',
    },
    caption: {
      ta: 'மாணவர் இணைப்பாடவிதான மற்றும் விளையாட்டுத் தளம்',
      en: 'Student Co-Curricular & Sports Grounds',
    },
    tag: { ta: 'விளையாட்டுத் தளம்', en: 'Athletics' },
  },
  {
    id: 'slide-6',
    src: slide6,
    alt: {
      ta: 'கோண்டாவில் இந்துக் கல்லூரி வளாகம் - படம் 6',
      en: 'College Community Gatherings',
    },
    caption: {
      ta: 'கல்லூரி சமூக மற்றும் கலாசார நிகழ்வுகள்',
      en: 'Community Life & Celebrations',
    },
    tag: { ta: 'சமூக நிகழ்வு', en: 'Community' },
  },
];

export const PAGE_BANNER_KEYS: PageBannerKey[] = [
  'about',
  'administration',
  'students',
  'extra-curricular',
  'gallery',
  'notices',
  'contact',
];

export const DEFAULT_PAGE_BANNERS: Record<PageBannerKey, PageBannerItem> = {
  about: {
    id: 'about',
    title: { ta: 'கோண்டாவில் இந்துக் கல்லூரி பற்றி', en: 'About Kondavil Hindu College' },
    description: {
      ta: '1878 முதல் யாழ்ப்பாண மண்ணில் பண்பாட்டு விழுமியங்களுடன் கல்வி ஒளியைப் பரப்பி வரும் பாரம்பரியக் கல்லூரி.',
      en: 'Preserving cultural heritage, scholarly discipline, and moral leadership in Jaffna since 1878.',
    },
    imageSrc: PAGE_HERO_IMAGES.about,
    order: 0,
  },
  administration: {
    id: 'administration',
    title: { ta: 'கல்லூரி நிர்வாகம்', en: 'College Administration' },
    description: {
      ta: 'அதிபர், பிரதி அதிபர்கள், முன்னாள் அதிபர்கள், ஆசிரியர் குழாம் மற்றும் கல்விசாரா ஊழியர்களின் விபரங்கள்.',
      en: 'Leadership directory featuring our Principal, past principals, teaching faculty, and non-academic staff.',
    },
    imageSrc: PAGE_HERO_IMAGES.administration,
    order: 1,
  },
  students: {
    id: 'students',
    title: { ta: 'மாணவர்கள்', en: 'Students' },
    description: {
      ta: 'கோண்டாவில் இந்துக் கல்லூரி மாணவர் தொடர்பான தகவல்கள்.',
      en: 'Student leadership and campus conduct guidelines at Kondavil Hindu College',
    },
    imageSrc: PAGE_HERO_IMAGES.students,
    order: 2,
  },
  'extra-curricular': {
    id: 'extra-curricular',
    title: { ta: 'இணைப்பாடவிதானம்', en: 'Co-Curricular Life' },
    description: {
      ta: 'மாணவர்களின் தலைமைத்துவம், சமூகப் பொறுப்பு, கலை இலக்கியம் மற்றும் விளையாட்டுத் திறன்களை வளர்க்கும் கல்லூரியின் இணைப்பாடவிதானச் செயற்பாடுகள்.',
      en: 'Student societies, leadership forums, and athletic programmes that cultivate teamwork, civic responsibility, cultural expression, and sportsmanship.',
    },
    imageSrc: PAGE_HERO_IMAGES.extraCurricular,
    order: 3,
  },
  gallery: {
    id: 'gallery',
    title: { ta: 'வளாக புகைப்பட தொகுப்பு', en: 'Campus Photo Gallery' },
    description: {
      ta: 'கல்லூரி நிகழ்வுகளின் புகைப்படங்கள். ஒரு அல்பத்தைத் தெரிவு செய்து அல்லது அனைத்துப் படங்களையும் ஒரே பார்வையில் காணலாம்.',
      en: 'Photographs capturing cultural observances, student milestones, and campus events.',
    },
    imageSrc: PAGE_HERO_IMAGES.gallery,
    order: 4,
  },
  notices: {
    id: 'notices',
    title: { ta: 'அறிவிப்பு பலகை', en: 'Notice Board' },
    description: {
      ta: 'கல்லூரியின் அதிகாரப்பூர்வ அறிவித்தல்கள், சுற்றறிக்கைகள் மற்றும் நிகழ்வு நேர அட்டவணைகள்.',
      en: 'Official school circulars, examination timetables, and upcoming college announcements.',
    },
    imageSrc: PAGE_HERO_IMAGES.notices,
    order: 5,
  },
  contact: {
    id: 'contact',
    title: { ta: 'கல்லூரி அமைவிடம் & முகவரிகள்', en: 'Contact & Campus Map' },
    description: {
      ta: 'மேலதிக விபரங்களுக்கு கல்லூரி அலுவலகத்தைத் தொடர்பு கொள்ளவும்.',
      en: 'Please reach out to the College Office for inquiries, admissions, or transcripts.',
    },
    imageSrc: PAGE_HERO_IMAGES.contact,
    order: 6,
  },
};
