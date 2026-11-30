import {
  AnthemSection,
  ClubInfo,
  ExamPassRate,
  HistoryMilestone,
  ImpactCardConfig,
  LocalizedText,
  PrefectRow,
  QualityIndicatorYear,
  SportsAchievement,
} from '../types/school';

export const HISTORY_INTRO: LocalizedText[] = [
  {
    ta: 'கோண்டாவில் இந்துக் கல்லூரி 1878 ஆம் ஆண்டு நிறுவப்பட்டது. ஒரு நூற்றாண்டுக்கும் மேலாக இப்பிரதேச மாணவர்களுக்குக் கல்வி வழங்கி, சமூகத்தின் கலங்கரை விளக்கமாகத் திகழ்கிறது.',
    en: 'Founded in 1878, Kondavil Hindu College has served for well over a century as a beacon of learning, cultural preservation, and civic virtue for generations of students across Jaffna.',
  },
  {
    ta: 'பிரித்தானியர் ஆட்சிக் காலத்தில் 19 ஆம் நூற்றாண்டில் சைவமும் தமிழும் நலிந்து காணப்பட்டது. நல்லைநகர் நாவலரிடம் கற்ற நம் பெருமகனார் வெங்கடாசல ஐயர், முருகேசு ஐயர் “நாவலர்” வழிகாட்டலில் திண்ணைப் பாடசாலையாக 1878 ஆம் ஆண்டு பங்குனி மாதம் 5 ஆம் திகதி இதனை உருவாக்கினார். தாய்மொழிக் கல்வி, சைவ கலாசாரங்களை வளர்ப்பதாக உருவாக்கப்பட்ட இப் பாடசாலை, தொடர்ந்து வந்த அதிபர்களால் வழிநடாத்தப்பட்டு பல தடங்களை பதித்து வந்துள்ளது.',
    en: 'During the late 19th-century colonial era, when Tamil and Saivite traditions faced decline, Venkatachala Iyer, a scholar mentored by Arumuga Navalar of Nallur, established this institution on March 5, 1878 alongside Murugesu Iyer as a traditional Thinnai Paadasalai. Built to champion mother-tongue education and Saiva heritage, the college has grown steadily under successive generations of dedicated principals.',
  },
];

export const HISTORY_MILESTONES: HistoryMilestone[] = [
  { year: '1892', description: { ta: 'அரச அங்கீகாரம் கிடைத்தமை', en: 'Received official government recognition as a registered school' } },
  { year: '1915', description: { ta: 'கனிஷ்ட பாடசாலையாக தரமுயர்வு', en: 'Elevated to Junior Secondary School status' } },
  { year: '1928', description: { ta: 'கனிஷ்ட பொது தராதர பத்திர பரீட்சைக்கு தோற்றும் அங்கீகாரம்', en: 'Accredited to present candidates for the Junior School Certificate examination' } },
  { year: '1932', description: { ta: 'சிரேஷ்ட பாடசாலையாக தரமுயர்த்தப்பட்டது', en: 'Upgraded to Senior Secondary School' } },
  { year: '1960', description: { ta: 'அரசு பொறுப்பேற்றமை', en: 'Vested under national government school administration' } },
  { year: '1982', description: { ta: 'மகாவித்தியாலயமாக தரமுயர்வு', en: 'Upgraded to Maha Vidyalayam status' } },
  { year: '2000', description: { ta: '1C பாடசாலையாக க.பொ.த (உ/த) கலைப்பிரிவு ஆரம்பம்', en: 'Classified as a Type 1C school with the launch of the G.C.E. (A/L) Arts stream' } },
  { year: '2009', description: { ta: 'க.பொ.த (உ/த) வர்த்தகப்பிரிவு ஆரம்பம்', en: 'Introduced the G.C.E. (A/L) Commerce stream' } },
  { year: '2011', description: { ta: 'ஆயிரம் பாடசாலை திட்டத்தில் உள்வாங்கியமை', en: 'Selected for the national Thousand Schools Development Programme' } },
  { year: '2013', description: { ta: '1AB பாடசாலையாக க.பொ.த (உ/த) கணித விஞ்ஞான பிரிவு ஆரம்பம்', en: 'Elevated to Type 1AB school status with G.C.E. (A/L) Physical Science & Mathematics streams' } },
  { year: '2014', description: { ta: 'ஆரம்பக் கல்வி பிரிவு தரம் 1 ஆரம்பம்', en: 'Re-established the Primary Section starting from Grade 1' } },
  { year: '2018', description: { ta: 'கற்றல் வளநிலைய நிகழ்நிலை வகுப்பு ஆரம்பம்', en: 'Launched the Learning Resource Centre and interactive digital classroom programmes' } },
  {
    year: '2021',
    description: {
      ta: 'மைதான விளையாட்டரங்கு புனரமைப்பு, கிழக்கு மைதான சுற்றுமதில், முகப்பு மதில் பொன்மொழிகளுடன் ஓவியம், பாதுகாப்பு கமரா பொருத்தியமை, Smart Board, கோவை அலுமாரி பொருத்தியமை, Colour Printer, சிறுவர் முற்றம் அமைக்கப்பட்டமை',
      en: 'Refurbished the athletic pavilion, built the eastern boundary wall, painted cultural murals and maxims along the frontage, installed CCTV security and Smart Boards, and created a dedicated children’s courtyard',
    },
  },
  { year: '2023', description: { ta: 'பாடசாலை பெயர் வரையப்பட்டமை', en: 'Commissioned new monumental college gateway signage' } },
  {
    year: '2024',
    description: {
      ta: 'தரம் 1 திறன் வகுப்பறை திறந்தமை, கட்டடம் B வர்ணம் பூசப்பட்டமை, விசேட கல்வி அலகு வர்ணம் பூசப்பட்டமை, கட்டடம் C வர்ணம் பூசப்பட்டமை, ஆரம்பக்கல்வி மலசல கூடம் அமைக்கப்பட்டமை',
      en: 'Inaugurated the Grade 1 Smart Classroom, repainted Buildings B and C along with the Special Education Unit, and completed new primary-section sanitation facilities',
    },
  },
  {
    year: '2025',
    description: {
      ta: 'திறன்வகுப்பறை 2,3,4,5 என்பன அமைக்கப்பட்டமை, மேற்கு மண்டப கூரை, நிலம் திருத்தம், ஆண்கள், பெண்கள் மலசலகூடத் திருத்தம், பிரார்த்தனை மண்டபத்திற்கு ரெராசோ பதித்தல்',
      en: 'Equipped Smart Classrooms 2–5, restored the Western Hall roof and flooring, upgraded student sanitation blocks, and laid terrazzo flooring in the College Prayer Hall',
    },
  },
];

export const COLLEGE_ANTHEM: AnthemSection[] = [
  {
    title: { ta: 'பல்லவி', en: 'பல்லவி' },
    lines: [
      { ta: 'வாழியவே வாழியவே வாழிய வாழிய வாழியவே', en: 'வாழியவே வாழியவே வாழிய வாழிய வாழியவே' },
      { ta: 'எழில்மிகு கோண்டாவில் பதிமேவும் - எங்கள்', en: 'எழில்மிகு கோண்டாவில் பதிமேவும் - எங்கள்' },
      { ta: 'இந்துக் கல்லூரி வாழியவே', en: 'இந்துக் கல்லூரி வாழியவே' },
    ],
  },
  {
    title: { ta: 'அனுபல்லவி', en: 'அனுபல்லவி' },
    lines: [
      { ta: 'அழகுறு கல்வி கவின் கலை இன்பம்', en: 'அழகுறு கல்வி கவின் கலை இன்பம்' },
      { ta: 'அள்ளித்தருவாள் எமதன்னை', en: 'அள்ளித்தருவாள் எமதன்னை' },
    ],
  },
  {
    title: { ta: 'சரணம்', en: 'சரணம்' },
    lines: [
      { ta: 'தமிழோடு சைவம் தழைத்திட அருளும்', en: 'தமிழோடு சைவம் தழைத்திட அருளும்' },
      { ta: 'தாயைப் போற்றி துதிப்போமே!', en: 'தாயைப் போற்றி துதிப்போமே!' },
      { ta: 'அறிவியல் ஆங்கிலம் கணினி பல்துறையின்', en: 'அறிவியல் ஆங்கிலம் கணினி பல்துறையின்' },
      { ta: 'ஆக்க நலன்களும் அருள்வாளே!', en: 'ஆக்க நலன்களும் அருள்வாளே!' },
      { ta: '', en: '' },
      { ta: 'ஒழுக்கமும் பண்பும் உடையவராகி', en: 'ஒழுக்கமும் பண்பும் உடையவராகி' },
      { ta: 'உயரும் வழிகள் காண்போமே', en: 'உயரும் வழிகள் காண்போமே' },
      { ta: 'மகிழ்ச்சி நல்லெண்ணம் மதித்திடும் அன்பால்', en: 'மகிழ்ச்சி நல்லெண்ணம் மதித்திடும் அன்பால்' },
      { ta: 'மாணவர் நாம் உள்ளம் மலர்வோமே!', en: 'மாணவர் நாம் உள்ளம் மலர்வோமே!' },
    ],
  },
];

export const PREFECTS_2026: PrefectRow[] = [
  { role: { ta: 'சிரேஷ்ட மாணவத் தலைவர்', en: 'Head Prefect' }, name: '—', grade: '—' },
  { role: { ta: 'பிரதி சிரேஷ்ட மாணவத் தலைவர்', en: 'Deputy Head Prefect' }, name: '—', grade: '—' },
  { role: { ta: 'மாணவத் தலைவர்', en: 'Senior Prefect' }, name: '—', grade: '—' },
  { role: { ta: 'மாணவத் தலைவர்', en: 'Senior Prefect' }, name: '—', grade: '—' },
];

export const STUDENT_CODE_OF_CONDUCT_NOTE: LocalizedText = {
  ta: 'மாணவர்கள் பாடசாலை நேர ஒழுங்கு, சீருடைப் பண்பு, ஆசிரியர் மற்றும் பெரியோர் மதிப்பு, கல்வி ஒழுக்கம் மற்றும் பாடசாலைச் சொத்துக்களைப் பாதுகாத்தல் ஆகிய அடிப்படை விதிகளைக் கடைப்பிடிப்பது கட்டாயமாகும்.',
  en: 'Students are expected to uphold punctuality, pride in their school uniform, respect toward teachers and elders, academic integrity, and responsible stewardship of all college property.',
};

export const CLUBS_LIST: ClubInfo[] = [
  {
    name: { ta: 'ஆரம்பக்கல்வி மன்றம்', en: 'Primary Section Circle' },
    teacherInCharge: { ta: 'திருமதி அருட்செல்வி யோகேஸ்வரன்', en: 'Mrs. Arutselvi Yogeswaran' },
    members: [
      { ta: 'போசகர்: திரு. ந. தயாளன் (அதிபர்)', en: 'Patron: Mr. N. Thayalan (Principal)' },
      { ta: 'தலைவர்: செல்வி த. லிர்த்திகா', en: 'President: Miss T. Lirthika' },
      { ta: 'உப தலைவர்: செல்வி . தாட்சாயினி', en: 'Vice President: Miss Thatchayini' },
      { ta: 'செயலாளர்: செல்வி அ. யஸ்னிக்கா', en: 'Secretary: Miss A. Yasnika' },
      { ta: 'பொருளாளர்: செல்வி கு. பதுசாளினி', en: 'Treasurer: Miss K. Pathushalini' },
    ],
  },
  {
    name: { ta: 'தமிழ் மன்றம்', en: 'Tamil Literary Union' },
    teacherInCharge: { ta: 'திருமதி றமணி தயாபரன்', en: 'Mrs. Ramani Thayaparan' },
    members: [],
  },
  {
    name: { ta: 'உளநல மன்றம்', en: 'Student Wellbeing & Counselling Society' },
    teacherInCharge: { ta: 'திருமதி ஜெ. ரேணுகா', en: 'Mrs. J. Renuga' },
    members: [
      { ta: 'போசகர்: திரு. ந. தயாளன் (அதிபர்)', en: 'Patron: Mr. N. Thayalan (Principal)' },
      { ta: 'தலைவர்: செல்வன் ஏ. சபீஷன்', en: 'President: Master A. Sabeeshan' },
      { ta: 'செயலாளர்: செல்வி யோ. அபர்ணா', en: 'Secretary: Miss Y. Aparna' },
      { ta: 'உப தலைவர்: செல்வன் ர. விதுசன்', en: 'Vice President: Master R. Vithushan' },
      { ta: 'உப செயலாளர்: செல்வி தி. சஸ்னிக்கா', en: 'Assistant Secretary: Miss T. Sasnika' },
    ],
  },
  {
    name: { ta: 'கணித விஞ்ஞான மன்றம்', en: 'Mathematics & Science Society' },
    teacherInCharge: {
      ta: 'திரு. க. பிரகதீஸ், திருமதி ச. பகீரதி, திருமதி கு. ரமணன், திரு. நா. நித்தியலிங்கம், திருமதி பி. நிரோஜா, திரு. ந. கிருபாகரன், திரு. கு. உபேந்திரன், திரு. ந. ரமணன், திரு. கு. சந்திரகுமார், திருமதி சி. யோகமலர்',
      en: 'Mr. G. Piragadeesh, Mrs. S. Paheerathi, Mrs. K. Ramanan, Mr. N. Nithiyalingam, Miss J. Niroja, Mr. N. Kirupakaran, Mr. G. Ubenthiran, Mr. N. Ramanan, Mr. K. Chandrakumar, Mrs. S. Yogamalar',
    },
    members: [],
  },
  {
    name: { ta: 'விவசாயக் கழகம்', en: 'Young Farmers & Agricultural Club' },
    teacherInCharge: { ta: 'திருமதி குமுதினி ராஜேந்திரன்', en: 'Mrs. Kumuthini Rajendran' },
    members: [
      { ta: 'போசகர்: திரு. ந. தயாளன் (அதிபர்)', en: 'Patron: Mr. N. Thayalan (Principal)' },
      { ta: 'தலைவர்: செல்வன் பு. தேனுஜன்', en: 'President: Master P. Thenujan' },
      { ta: 'செயலாளர்: செல்வன் சி. சுஜிர்தன்', en: 'Secretary: Master S. Sujirthan' },
      { ta: 'பொருளாளர்: செல்வன் க. கவிப்பிரியன்', en: 'Treasurer: Master K. Kavippriyan' },
    ],
  },
  {
    name: { ta: 'சுகாதார மேம்பாட்டுக் கழகம்', en: 'Health Promotion Society' },
    teacherInCharge: {
      ta: 'திருமதி ரே. சிவசிதம்பரம், திரு. த. பகீரதராஜ், திருமதி கு. ரமணன், திருமதி ப. சந்திரகாசன்',
      en: 'Mrs. R. Sivasithamparam, Mr. T. Baheeratharaj, Mrs. K. Ramanan, Mrs. B. Santhirakasan',
    },
    members: [
      { ta: 'போசகர்: திரு. ந. தயாளன் (அதிபர்)', en: 'Patron: Mr. N. Thayalan (Principal)' },
      { ta: 'தலைவர்: செல்வன் ஜெ. ஜெம்சன்', en: 'President: Master J. Jemson' },
      { ta: 'செயலாளர்: செல்வன் ச. ரிசாளன்', en: 'Secretary: Master S. Rishalan' },
      { ta: 'பொருளாளர்: செல்வன் சு. பவசரண்யன்', en: 'Treasurer: Master S. Pavasaranyan' },
      { ta: 'உப தலைவர்: செல்வி சி. சசினிக்கா', en: 'Vice President: Miss S. Sasinika' },
      { ta: 'உப செயலாளர்: செல்வி ம. வைஷ்ணவி', en: 'Assistant Secretary: Miss M. Vaishnavi' },
    ],
  },
  {
    name: { ta: 'நூலக மன்றம்', en: 'Library & Readers’ Guild' },
    teacherInCharge: { ta: 'திருமதி சு. குமரன்', en: 'Mrs. S. Cumaran' },
    members: [
      { ta: 'போசகர்: திரு. ந. தயாளன் (அதிபர்)', en: 'Patron: Mr. N. Thayalan (Principal)' },
      { ta: 'தலைவர்: செல்வி ஜெ. அஸ்மியா', en: 'President: Miss J. Asmiya' },
      { ta: 'செயலாளர்: செல்வி டி. ரேனுஜா', en: 'Secretary: Miss T. Renuja' },
      { ta: 'பொருளாளர்: செல்வி நி. யஸ்வினி', en: 'Treasurer: Miss N. Yaswini' },
      { ta: 'உப தலைவர்: செல்வி தி. சசினிக்கா', en: 'Vice President: Miss T. Sasinika' },
      { ta: 'உப செயலாளர்: செல்வி ஜோ. அபர்ணா', en: 'Assistant Secretary: Miss J. Aparna' },
    ],
  },
  {
    name: { ta: 'இந்து மன்றம்', en: 'Hindu Religious Society' },
    teacherInCharge: {
      ta: 'திரு. ந. கிருபாகரன், திருமதி வ. ஒளிவண்ணன், திரு. சி. சத்தியரூபன், திரு. பொ. சிவபாதம், திருமதி மே. வீரசுதாகரன், திருமதி ம. பிரகாஸ்',
      en: 'Mr. N. Kirupakaran, Mrs. V. Olivannan, Mr. S. Sathiyaruban, Mr. P. Sivapatham, Mrs. M. Veerasuthakaran, Mrs. M. Piragash',
    },
    members: [
      { ta: 'போசகர்: திரு. ந. தயாளன் (அதிபர்)', en: 'Patron: Mr. N. Thayalan (Principal)' },
      { ta: 'தலைவர்: செல்வன் க. பவசரண்யன்', en: 'President: Master K. Pavasaranyan' },
      { ta: 'செயலாளர்: செல்வி க. சயனிகா', en: 'Secretary: Miss K. Sayanika' },
      { ta: 'உப தலைவர்: செல்வி ஜெ. பிரவீனா', en: 'Vice President: Miss J. Praveena' },
      { ta: 'பொருளாளர்: செல்வி ஜோ. அபர்ணா', en: 'Treasurer: Miss J. Aparna' },
    ],
  },
  {
    name: { ta: 'சமூக விஞ்ஞான மன்றம்', en: 'Social Sciences Forum' },
    teacherInCharge: {
      ta: 'திருமதி வி. நந்தகுமார், திருமதி அ. செந்தில்குமார், திருமதி று. டெஸ்மன், திரு. பா. பாலகிரிதரன், திரு. தி.ஜெகதீஸ்வரன்',
      en: 'Mrs. V. Nanthakumar, Mrs. A. Senthilkumar, Mrs. C. J. R. T. Desmon, Mr. B. Balakiritharan, Mr. T. Jegatheeswaran',
    },
    members: [
      { ta: 'போசகர்: திரு. ந. தயாளன் (அதிபர்)', en: 'Patron: Mr. N. Thayalan (Principal)' },
      { ta: 'தலைவர்: செல்வன் சு. பவசரண்யன்', en: 'President: Master S. Pavasaranyan' },
      { ta: 'செயலாளர்: செல்வி யோ. அபர்ணா', en: 'Secretary: Miss Y. Aparna' },
      { ta: 'உப தலைவர்: செல்வி தி. சஸ்னிக்கா', en: 'Vice President: Miss T. Sasnika' },
      { ta: 'உப செயலாளர்: செல்வன் றி. எழிலகன்', en: 'Assistant Secretary: Master R. Elilakan' },
      { ta: 'பொருளாளர்: செல்வி ம. மேனுஜா', en: 'Treasurer: Miss M. Menuja' },
      {
        ta: 'ஏனைய உறுப்பினர்கள்: செல்வி S. கஜீனா, செல்வி P. ஸ்ரேயா, செல்வி T. வைஸ்ணவி, செல்வி A. சாலிக்கா, செல்வி J. தெனுசாயினி, செல்வன் S. நக்சிகன்',
        en: 'Executive Members: Miss S. Kajeena, Miss P. Shreya, Miss T. Vaishnavi, Miss A. Salika, Miss J. Thenushayini, Master S. Naksikan',
      },
    ],
  },
];

export const STUDENT_PARLIAMENT_EXECUTIVE: LocalizedText[] = [
  { ta: 'செயலாளர் நாயகம்: திரு. ந. தயாளன் (அதிபர்)', en: 'Secretary-General: Mr. N. Thayalan (Principal)' },
  {
    ta: 'பிரதி செயலாளர் நாயகம் (அபிவிருத்தி): திருமதி ரே. சிவசிதம்பரம் (உப அதிபர்)',
    en: 'Deputy Secretary-General (Development): Mrs. R. Sivasithamparam (Deputy Principal)',
  },
  {
    ta: 'பிரதி செயலாளர் நாயகம் (நிர்வாகம்): திருமதி அ. செந்தில்குமார்',
    en: 'Deputy Secretary-General (Administration): Mrs. A. Senthilkumar',
  },
  {
    ta: 'பிரதி செயலாளர் நாயகம் (ஒழுக்கம்): திருமதி று. டெஸ்மன்',
    en: 'Deputy Secretary-General (Discipline): Mrs. C. J. R. T. Desmon',
  },
  {
    ta: 'செயலாளர்: திரு. பா. பாலகிரிதரன்',
    en: 'Secretary: Mr. B. Balakiritharan',
  },
];

export const SPORTS_COACH_INFO: LocalizedText = {
  ta: 'Mr.M.Jasinthan (விளையாட்டுப் பயிற்றுவிப்பாளர்) – B.A (Hons), Dip in Sports Science',
  en: 'Mr. M. Jasinthan (Sports Coach) – B.A (Hons), Dip. in Sports Science',
};

export const SPORTS_ACHIEVEMENTS_2026: SportsAchievement[] = [
  {
    ageGroup: { ta: '16 வயது', en: 'Under 16' },
    studentName: { ta: 'தி.சசினிக்கா', en: 'T. Sasinika' },
    event: { ta: 'உயரம் பாய்தல்', en: 'High Jump' },
    place: { ta: '3ம் இடம்', en: '3rd Place' },
  },
  {
    ageGroup: { ta: '18 வயது', en: 'Under 18' },
    studentName: { ta: 'பு.தேனுஜன்', en: 'P. Thenujan' },
    event: { ta: '800m', en: '800m Track' },
    place: { ta: '3ம் இடம்', en: '3rd Place' },
  },
  {
    ageGroup: { ta: '18 வயது', en: 'Under 18' },
    studentName: { ta: 'ச.சந்தோஸ்', en: 'S. Santhosh' },
    event: { ta: 'குண்டு போடுதல்', en: 'Shot Put' },
    place: { ta: '3ம் இடம்', en: '3rd Place' },
  },
  {
    ageGroup: { ta: '21 வயது', en: 'Under 21' },
    studentName: { ta: 'S.ரிசாளன்', en: 'S. Rishalan' },
    event: { ta: 'நீளம் பாய்தல்', en: 'Long Jump' },
    place: { ta: '2ம் இடம்', en: '2nd Place' },
  },
];

export const STUDENT_ENROLLMENT_TOTAL = 148;

export const DEFAULT_STUDENT_CONDUCT_RULES: LocalizedText[] = [
  {
    ta: 'காலை 7:25 மணிக்கு முன்னர் பாடசாலைக்கு வருகை தருதலும், காலைப் பிரார்த்தனை மற்றும் ஒன்றுகூடலில் ஒழுங்குடன் பங்குபற்றுதலும் அவசியம்.',
    en: 'Arrive on campus before 7:25 AM and attend morning assembly and college prayers with reverence and discipline.',
  },
  {
    ta: 'பாடசாலை சீருடையை நேர்த்தியாகவும் கல்லூரி அடையாளத்துடன் தூய்மையாகவும் அணிதல் வேண்டும்.',
    en: 'Wear the prescribed college uniform neatly, cleanly, and with pride throughout school hours and official functions.',
  },
  {
    ta: 'ஆசிரியர்கள், ஊழியர்கள் மற்றும் சக மாணவர்களிடம் மரியாதை, பண்பு மற்றும் நேர்மையுடன் நடந்து கொள்ளல் வேண்டும்.',
    en: 'Show courtesy, respect, and integrity toward principals, teachers, non-academic staff, elders, and fellow students.',
  },
  {
    ta: 'வகுப்பறைகள், ஆய்வுகூடங்கள், திறன் வகுப்பறைகள் மற்றும் வளாகச் சொத்துக்களைப் பொறுப்புடன் பாதுகாத்தல் வேண்டும்.',
    en: 'Care responsibly for classrooms, science laboratories, Smart Classrooms, library resources, and all campus property.',
  },
];

export const DEFAULT_IMPACT_CARDS: ImpactCardConfig[] = [
  {
    id: 'teachers',
    value: 49,
    suffix: '',
    autoSource: 'none',
    label: { ta: 'ஆசிரியர் குழாம்', en: 'Teaching Faculty' },
    detail: {
      ta: 'அர்ப்பணிப்புள்ள கல்விசார் பணியாளர்கள்',
      en: 'Dedicated graduate & trained educators',
    },
  },
  {
    id: 'students',
    value: 148,
    suffix: '+',
    autoSource: 'none',
    label: { ta: 'மாணவர் எண்ணிக்கை', en: 'Enrolled Students' },
    detail: {
      ta: 'தரம் 1 முதல் உயர்தரம் (1AB) வரை',
      en: 'Grades 1 through G.C.E. A/L streams',
    },
  },
  {
    id: 'legacy',
    value: 148,
    suffix: '+',
    autoSource: 'legacy',
    label: { ta: 'பாரம்பரிய ஆண்டுகள்', en: 'Years of Legacy' },
    detail: {
      ta: '1878 ஆம் ஆண்டு முதல் கல்விச் சேவை',
      en: 'Serving Jaffna continuously since 1878',
    },
  },
  {
    id: 'quality',
    value: 73,
    suffix: '%',
    autoSource: 'quality',
    label: { ta: 'பண்புத்தரச் சுட்டி', en: 'Quality Indicator' },
    detail: {
      ta: 'பாடசாலை பண்புத்தர மதிப்பீட்டுச் சுட்டி',
      en: 'Composite school quality index (2026)',
    },
  },
];

export const GCE_AL_PASS_RATES: ExamPassRate[] = [
  {
    year: '2020',
    passRate: 38,
    highlight: { ta: '', en: '' },
  },
  {
    year: '2021',
    passRate: 62,
    highlight: { ta: '', en: '' },
  },
  {
    year: '2022',
    passRate: 33,
    highlight: { ta: '', en: '' },
  },
  {
    year: '2023',
    passRate: 80,
    highlight: { ta: '', en: '' },
  },
  {
    year: '2024',
    passRate: 56,
    highlight: { ta: '', en: '' },
  },
];

export const GCE_OL_PASS_RATES: ExamPassRate[] = [
  {
    year: '2021',
    passRate: 44,
    highlight: { ta: 'உயர்தரப் பிரிவிற்குத் தகுதி பெற்றோர்', en: 'Qualified for G.C.E. (A/L) Entry' },
  },
  {
    year: '2022',
    passRate: 44,
    highlight: { ta: 'உயர்தரப் பிரிவிற்குத் தகுதி பெற்றோர்', en: 'Qualified for G.C.E. (A/L) Entry' },
  },
  {
    year: '2023',
    passRate: 38,
    highlight: { ta: 'உயர்தரப் பிரிவிற்குத் தகுதி பெற்றோர்', en: 'Qualified for G.C.E. (A/L) Entry' },
  },
  {
    year: '2024',
    passRate: 33.3,
    highlight: { ta: 'உயர்தரப் பிரிவிற்குத் தகுதி பெற்றோர்', en: 'Qualified for G.C.E. (A/L) Entry' },
  },
  {
    year: '2025',
    passRate: 45,
    highlight: { ta: 'உயர்தரப் பிரிவிற்குத் தகுதி பெற்றோர்', en: 'Qualified for G.C.E. (A/L) Entry' },
  },
];

export const SCHOOL_QUALITY_INDICATORS: QualityIndicatorYear[] = [
  {
    year: '2024',
    overallScore: 69,
    band: { ta: '2024', en: '2024' },
  },
  {
    year: '2025',
    overallScore: 71,
    band: { ta: '2025', en: '2025' },
  },
  {
    year: '2026',
    overallScore: 73,
    band: { ta: '2026', en: '2026' },
  },
];
