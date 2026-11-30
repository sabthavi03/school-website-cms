import {
  ClubInfo,
  DeputyPrincipal,
  GalleryAlbum,
  HistoryMilestone,
  LocalizedText,
  NoticeItem,
  PageBannerItem,
  PageBannerKey,
  ParliamentMember,
  PastPrincipal,
  SiteSettings,
  SportsAchievement,
  StaffMember,
} from '../types/school';

export type SearchCategory =
  | 'page'
  | 'notice'
  | 'staff'
  | 'club'
  | 'history'
  | 'gallery'
  | 'sports';

export interface SearchResultItem {
  id: string;
  category: SearchCategory;
  categoryLabel: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  path: string;
  searchText: string;
}

export interface SearchCorpusInput {
  settings: SiteSettings;
  pageBanners?: Record<PageBannerKey, PageBannerItem>;
  notices: NoticeItem[];
  albums: GalleryAlbum[];
  teachingStaff: StaffMember[];
  nonAcademicStaff: StaffMember[];
  deputyPrincipals?: DeputyPrincipal[];
  pastPrincipals: PastPrincipal[];
  clubs: ClubInfo[];
  parliamentExecutive: ParliamentMember[];
  sportsAchievements: SportsAchievement[];
  historyMilestones: HistoryMilestone[];
}

export function buildSearchCorpus(data: SearchCorpusInput): SearchResultItem[] {
  const {
    settings,
    pageBanners,
    notices,
    albums,
    teachingStaff,
    nonAcademicStaff,
    deputyPrincipals = [],
    pastPrincipals,
    clubs,
    parliamentExecutive,
    sportsAchievements,
    historyMilestones,
  } = data;

  const nav = settings.navLabels || {};
  const bAbout = pageBanners?.about;
  const bAdmin = pageBanners?.administration;
  const bStudents = pageBanners?.students;
  const bExtra = pageBanners?.['extra-curricular'];
  const bGallery = pageBanners?.gallery;
  const bNotices = pageBanners?.notices;
  const bContact = pageBanners?.contact;

  const pageEntries: SearchResultItem[] = [
    {
      id: 'page-home',
      category: 'page',
      categoryLabel: { ta: 'பக்கம்', en: 'Page' },
      title: {
        ta: `${nav['/']?.ta || 'முகப்பு'} — ${settings.nameTa}`,
        en: `${nav['/']?.en || 'Home'} — ${settings.nameEn}`,
      },
      subtitle: {
        ta: `${settings.motto.ta} · ${settings.missionTitle.ta}`,
        en: `${settings.motto.en} · ${settings.missionTitle.en}`,
      },
      path: '/',
      searchText: `${settings.nameTa} ${settings.nameEn} ${settings.motto.ta} ${settings.motto.en} ${settings.missionStatement.ta} ${settings.missionStatement.en} ${settings.visionStatement.ta} ${settings.visionStatement.en} ${settings.heroDescription.ta} ${settings.heroDescription.en} ${nav['/']?.ta ?? ''} ${nav['/']?.en ?? ''} home முகப்பு`,
    },
    {
      id: 'page-about',
      category: 'page',
      categoryLabel: { ta: 'பக்கம்', en: 'Page' },
      title: bAbout?.title || {
        ta: 'எம்மைப் பற்றி — வரலாறு & கல்லூரிக் கீதம்',
        en: 'About Us — History, Vision & College Anthem',
      },
      subtitle: bAbout?.description || {
        ta: `${settings.establishedYear} முதல் வரலாறு, பணிக்கூற்று, தொலைநோக்கு, கீதம்`,
        en: `Heritage since ${settings.establishedYear}, Vision, Mission & College Anthem`,
      },
      path: '/about',
      searchText: `about history anthem vision mission founder ${settings.founder.ta} ${settings.founder.en} ${nav['/about']?.ta ?? ''} ${nav['/about']?.en ?? ''} ${bAbout?.title.ta ?? ''} ${bAbout?.title.en ?? ''} ${bAbout?.description.ta ?? ''} ${bAbout?.description.en ?? ''} எம்மைப் பற்றி வரலாறு கீதம் தொலைநோக்கு பணிக்கூற்று ${settings.historyIntro.map((p) => `${p.ta} ${p.en}`).join(' ')}`,
    },
    {
      id: 'page-admin',
      category: 'page',
      categoryLabel: { ta: 'பக்கம்', en: 'Page' },
      title: bAdmin?.title || { ta: 'நிர்வாகம் & ஆசிரியர் குழாம்', en: 'Administration & Teaching Faculty' },
      subtitle: bAdmin?.description || {
        ta: 'தற்போதைய அதிபர், முன்னாள் அதிபர்கள், ஆசிரியர்கள்',
        en: 'Current Principal, Past Principals, Teaching & Non-Academic Staff',
      },
      path: '/administration',
      searchText: `administration principal teachers faculty staff நிர்வாகம் அதிபர் ஆசிரியர்கள் ஊழியர்கள் ${nav['/administration']?.ta ?? ''} ${nav['/administration']?.en ?? ''} ${bAdmin?.title.ta ?? ''} ${bAdmin?.title.en ?? ''}`,
    },
    {
      id: 'page-students',
      category: 'page',
      categoryLabel: { ta: 'பக்கம்', en: 'Page' },
      title: bStudents?.title || { ta: 'மாணவர்கள் & ஒழுக்கக் கோவை', en: 'Students & Code of Conduct' },
      subtitle: bStudents?.description || {
        ta: 'மாணவர் ஒழுக்கக் கோவை மற்றும் வழிகாட்டல்கள்',
        en: 'Student Code of Conduct & Campus Guidelines',
      },
      path: '/students',
      searchText: `students code of conduct discipline rules மாணவர்கள் ஒழுக்கக் கோவை விதிகள் ${settings.studentCodeTitle.ta} ${settings.studentCodeTitle.en} ${settings.studentCodeNote.ta} ${settings.studentCodeNote.en} ${(settings.studentConductRules || []).map((r) => `${r.ta} ${r.en}`).join(' ')} ${nav['/students']?.ta ?? ''} ${nav['/students']?.en ?? ''}`,
    },
    {
      id: 'page-extra',
      category: 'page',
      categoryLabel: { ta: 'பக்கம்', en: 'Page' },
      title: bExtra?.title || {
        ta: 'இணைப்பாடவிதானம் & மன்றங்கள்',
        en: 'Co-Curricular, Societies & Student Parliament',
      },
      subtitle: bExtra?.description || {
        ta: 'கழகங்கள், மன்றங்கள் மற்றும் மாணவர் பாராளுமன்றம்',
        en: 'Clubs, Societies & Student Parliament',
      },
      path: '/extra-curricular',
      searchText: `extra curricular co-curricular clubs societies student parliament இணைப்பாடவிதானம் கழகங்கள் மன்றங்கள் பாராளுமன்றம் ${nav['/extra-curricular']?.ta ?? ''} ${nav['/extra-curricular']?.en ?? ''} ${bExtra?.title.ta ?? ''} ${bExtra?.title.en ?? ''}`,
    },
    {
      id: 'page-gallery',
      category: 'page',
      categoryLabel: { ta: 'பக்கம்', en: 'Page' },
      title: bGallery?.title || { ta: 'புகைப்படத் தொகுப்பு', en: 'Campus & Event Photo Gallery' },
      subtitle: {
        ta: `${albums.length} நிகழ்வு அல்பங்கள்`,
        en: `${albums.length} Event Photo Albums`,
      },
      path: '/gallery',
      searchText: `gallery photos albums புகைப்படத் தொகுப்பு அல்பம் படங்கள் ${nav['/gallery']?.ta ?? ''} ${nav['/gallery']?.en ?? ''} ${bGallery?.title.ta ?? ''} ${bGallery?.title.en ?? ''}`,
    },
    {
      id: 'page-notices',
      category: 'page',
      categoryLabel: { ta: 'பக்கம்', en: 'Page' },
      title: bNotices?.title || { ta: 'அறிவிப்பு பலகை', en: 'Official Notice Board' },
      subtitle: bNotices?.description || {
        ta: 'பாடசாலை சுற்றறிக்கைகள் மற்றும் அண்மைய அறிவித்தல்கள்',
        en: 'Official school circulars & recent notices',
      },
      path: '/notices',
      searchText: `notices circulars announcements exam medical sports அறிவித்தல்கள் அறிவிப்பு பலகை சுற்றறிக்கை ${nav['/notices']?.ta ?? ''} ${nav['/notices']?.en ?? ''} ${bNotices?.title.ta ?? ''} ${bNotices?.title.en ?? ''}`,
    },
    {
      id: 'page-contact',
      category: 'page',
      categoryLabel: { ta: 'பக்கம்', en: 'Page' },
      title: bContact?.title || { ta: 'தொடர்புகளுக்கு & அமைவிடம்', en: 'Contact & Campus Location Map' },
      subtitle: {
        ta: `${settings.phone} · ${settings.locationShort.ta}`,
        en: `${settings.phone} · ${settings.locationShort.en}`,
      },
      path: '/contact',
      searchText: `contact phone email address map location office hours ${settings.email} ${settings.phone} ${settings.locationFull.ta} ${settings.locationFull.en} ${nav['/contact']?.ta ?? ''} ${nav['/contact']?.en ?? ''} தொடர்புகளுக்கு முகவரி தொலைபேசி மின்னஞ்சல் அமைவிடம் வரைபடம்`,
    },
  ];

  const items: SearchResultItem[] = [...pageEntries];

  for (const notice of notices) {
    const bodyText = (notice.paragraphs || []).map((p) => `${p.ta} ${p.en}`).join(' ');
    items.push({
      id: `notice-${notice.id}`,
      category: 'notice',
      categoryLabel: { ta: 'அறிவித்தல்', en: 'Notice' },
      title: notice.title,
      subtitle: {
        ta: `${notice.dateLabel.ta} — ${notice.excerpt.ta}`,
        en: `${notice.dateLabel.en} — ${notice.excerpt.en}`,
      },
      path: `/notice/${notice.slug}`,
      searchText: `${notice.title.ta} ${notice.title.en} ${notice.dateLabel.ta} ${notice.dateLabel.en} ${notice.excerpt.ta} ${notice.excerpt.en} ${bodyText} notice announcement circular அறிவித்தல்`,
    });
  }

  items.push({
    id: 'principal-current',
    category: 'staff',
    categoryLabel: { ta: 'நிர்வாகம்', en: 'Leadership' },
    title: settings.principalName,
    subtitle: {
      ta: `${settings.principalRole.ta} · ${settings.principalQualifications}`,
      en: `${settings.principalRole.en} · ${settings.principalQualifications}`,
    },
    path: '/administration',
    searchText: `${settings.principalName.ta} ${settings.principalName.en} ${settings.principalQualifications} ${settings.principalMessageQuote.ta} ${settings.principalMessageQuote.en} principal அதிபர்`,
  });

  teachingStaff.forEach((teacher, idx) => {
    items.push({
      id: `teacher-${teacher.id || idx}`,
      category: 'staff',
      categoryLabel: { ta: 'ஆசிரியர்', en: 'Faculty' },
      title: { ta: teacher.name, en: teacher.name },
      subtitle: {
        ta: `ஆசிரியர் குழாம் · ${teacher.qualifications}`,
        en: `Teaching Faculty · ${teacher.qualifications}`,
      },
      path: `/administration?q=${encodeURIComponent(teacher.name)}`,
      searchText: `${teacher.name} ${teacher.qualifications} teacher faculty ஆசிரியர்`,
    });
  });

  nonAcademicStaff.forEach((staff, idx) => {
    items.push({
      id: `non-academic-${staff.id || idx}`,
      category: 'staff',
      categoryLabel: { ta: 'ஊழியர்', en: 'Staff' },
      title: { ta: staff.name, en: staff.name },
      subtitle: {
        ta: `${staff.role?.ta || 'கல்விசாரா ஊழியர்'} · ${staff.qualifications}`,
        en: `${staff.role?.en || 'Non-Academic Staff'} · ${staff.qualifications}`,
      },
      path: '/administration',
      searchText: `${staff.name} ${staff.role?.ta ?? ''} ${staff.role?.en ?? ''} ${staff.qualifications}`,
    });
  });

  deputyPrincipals.forEach((dp, idx) => {
    if (!dp.name || dp.name.trim() === '—') return;
    items.push({
      id: `deputy-${dp.id || idx}`,
      category: 'staff',
      categoryLabel: { ta: 'பிரதி / உதவி அதிபர்', en: 'Leadership' },
      title: { ta: dp.name, en: dp.name },
      subtitle: dp.role,
      path: '/administration',
      searchText: `${dp.name} ${dp.role.ta} ${dp.role.en} deputy assistant principal அதிபர்`,
    });
  });

  pastPrincipals.forEach((pp, idx) => {
    items.push({
      id: `past-principal-${pp.id || idx}`,
      category: 'staff',
      categoryLabel: { ta: 'முன்னாள் அதிபர்', en: 'Past Principal' },
      title: pp.name,
      subtitle: pp.period,
      path: '/administration',
      searchText: `${pp.name.ta} ${pp.name.en} ${pp.period.ta} ${pp.period.en} past principal முன்னாள் அதிபர்`,
    });
  });

  clubs.forEach((club, idx) => {
    const memberText = club.members.map((m) => `${m.ta} ${m.en}`).join(' ');
    items.push({
      id: `club-${club.id || idx}`,
      category: 'club',
      categoryLabel: { ta: 'கழகம் / மன்றம்', en: 'Society / Club' },
      title: club.name,
      subtitle: {
        ta: `பொறுப்பாசிரியர்: ${club.teacherInCharge.ta}`,
        en: `Teacher-in-Charge: ${club.teacherInCharge.en}`,
      },
      path: '/extra-curricular',
      searchText: `${club.name.ta} ${club.name.en} ${club.teacherInCharge.ta} ${club.teacherInCharge.en} ${memberText} club society கழகம் மன்றம்`,
    });
  });

  items.push({
    id: 'student-parliament',
    category: 'club',
    categoryLabel: { ta: 'மாணவர் அமைப்பு', en: 'Student Body' },
    title: { ta: 'மாணவர் பாராளுமன்றம்', en: 'Student Parliament Executive' },
    subtitle: {
      ta: 'நிறைவேற்று சபை — அதிபர் மற்றும் ஆசிரியர் ஆலோசகர்கள்',
      en: 'Executive Council & Advisory Faculty',
    },
    path: '/extra-curricular',
    searchText: `student parliament மாணவர் பாராளுமன்றம் ${parliamentExecutive.map((r) => `${r.title.ta} ${r.title.en}`).join(' ')}`,
  });

  sportsAchievements.forEach((sport, idx) => {
    items.push({
      id: `sport-${sport.id || idx}`,
      category: 'sports',
      categoryLabel: { ta: 'விளையாட்டுச் சாதனை', en: 'Sports' },
      title: {
        ta: `${sport.studentName.ta} — ${sport.event.ta}`,
        en: `${sport.studentName.en} — ${sport.event.en}`,
      },
      subtitle: {
        ta: `${sport.ageGroup.ta} · ${sport.place.ta}`,
        en: `${sport.ageGroup.en} · ${sport.place.en}`,
      },
      path: '/extra-curricular',
      searchText: `${sport.studentName.ta} ${sport.studentName.en} ${sport.event.ta} ${sport.event.en} ${sport.ageGroup.ta} ${sport.ageGroup.en} ${sport.place.ta} ${sport.place.en} sports athletics விளையாட்டு`,
    });
  });

  historyMilestones.forEach((ms, idx) => {
    items.push({
      id: `milestone-${ms.id || `${ms.year}-${idx}`}`,
      category: 'history',
      categoryLabel: { ta: `வரலாறு (${ms.year})`, en: `History (${ms.year})` },
      title: {
        ta: `${ms.year} — கல்லூரி மைல்கல்`,
        en: `${ms.year} — College Milestone`,
      },
      subtitle: ms.description,
      path: '/about',
      searchText: `${ms.year} ${ms.description.ta} ${ms.description.en} history milestone வரலாறு`,
    });
  });

  albums.forEach((album) => {
    const photosText = (album.photos || [])
      .map((p) => `${p.alt.ta} ${p.alt.en} ${p.caption.ta} ${p.caption.en}`)
      .join(' ');
    items.push({
      id: `album-${album.id}`,
      category: 'gallery',
      categoryLabel: { ta: 'புகைப்பட அல்பம்', en: 'Photo Album' },
      title: album.title,
      subtitle: {
        ta: `${album.dateLabel.ta} · ${album.photos.length} படங்கள்`,
        en: `${album.dateLabel.en} · ${album.photos.length} photos`,
      },
      path: `/album/${album.slug}`,
      searchText: `${album.title.ta} ${album.title.en} ${album.dateLabel.ta} ${album.dateLabel.en} ${photosText} gallery album photo புகைப்படம்`,
    });
  });

  return items;
}

export function searchSiteByKeyword(
  rawQuery: string,
  corpus: SearchResultItem[],
  limit = 10
): SearchResultItem[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];

  const tokens = query.split(/\s+/).filter(Boolean);
  const scored: { item: SearchResultItem; score: number }[] = [];

  for (const item of corpus) {
    const titleStr = `${item.title.ta} ${item.title.en}`.toLowerCase();
    const subtitleStr = `${item.subtitle.ta} ${item.subtitle.en}`.toLowerCase();
    const fullStr = item.searchText.toLowerCase();

    const allTokensMatch = tokens.every((tok) => fullStr.includes(tok));
    if (!allTokensMatch) continue;

    let score = 1;
    if (titleStr.includes(query)) score += 10;
    else if (tokens.every((tok) => titleStr.includes(tok))) score += 6;
    if (subtitleStr.includes(query)) score += 4;
    if (item.category === 'notice' || item.category === 'page') score += 2;

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}
