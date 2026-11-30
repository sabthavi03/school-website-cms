import staffGroupImg from '../assets/images/faculty_staff_group_1795016102849.jpg';
import principalImg from '../assets/images/IMG_5676-scaled.jpeg';
import { DeputyPrincipal, LocalizedText, PastPrincipal, StaffMember } from '../types/school';

export const PRINCIPAL_PORTRAIT = principalImg;
export const STAFF_GROUP_PHOTO = staffGroupImg;

export const CURRENT_PRINCIPAL: StaffMember = {
  name: 'Mr.N.Thayalan',
  role: { ta: 'அதிபர்', en: 'Principal' },
  qualifications: 'M.Ed., M.A., M.Sc., SLPS-I',
};

export const CURRENT_PRINCIPAL_NAME = {
  ta: 'திரு ந.தயாளன்',
  en: 'Mr. N. Thayalan',
};

export const PRINCIPAL_MESSAGE_PARAGRAPHS: LocalizedText[] = [
  {
    ta: 'பாடசாலை என்பது அதுசார்ந்த சமூகத்தின் எண்ணங்களின் பிரதிபலிப்பாகும். தான்சார்ந்த சமூகம் எதிர்பார்க்கின்ற உள்ளார்ந்த பிரஜைகளை உருவாக்குகின்ற அரிய பணியினை கடந்து 148 ஆண்டுகளுக்கு மேலாக ஆற்றிவருகின்ற பாடசாலை அன்னையின் புகழை உலகெங்கிலும் பரவச் செய்வதில் பங்காற்றுவதாக இத்தளம் அமையும் என்பது மறுக்க முடியாத உண்மையாகும்.',
    en: "A school is a reflection of the thoughts of the society it belongs to. It is an undeniable truth that this platform/website will contribute to spreading worldwide the fame of our Mother School, which has been carrying out the rare mission of shaping worthy citizens expected by its society for more than 148 years.",
  },
  {
    ta: 'அறிவு மயச் சமூகத்தில் ஒடுக்கம் மிகுந்தவர்களாக விளங்கும் நற்பிரஜைகளை உருவாக்கும் சிறப்பம்சத்த பணியில் ஈடுபட்டு வரும் பாடசாலை அன்னையின் செயற்பாடுகள் தொடர்பில் கிடைக்கப்பெறும் தகவல்களை உலகெங்கிலும் பரவச் செய்வதில் இத்தளம் பெரும் பங்காற்றும் என்பது தொடர்பில் மகிழ்வடைகின்றேன்.',
    en: 'I am delighted that this platform/website will play a major role in spreading across the world information regarding the activities of our Mother School, which is engaged in the distinctive mission of producing well-disciplined, good citizens within a knowledge-driven society.',
  },
  {
    ta: 'பாடசாலையின் கல்விசார் செயற்பாடுகள் இணைப்பாடவிதானச் செயற்பாடுகள் மற்றும் சமூக ஒத்திசைவுக்கான செயற்பாடுகள் மாணவர்களது கற்றல் அடைவுகள் மற்றும் இணை பாடவிதான அடைவுகள் அனைத்தும் இத்தளமூடாக உலகெங்கிலும் பரந்து வாழும் பாடசாலை அன்னையின் புதல்வர்கள் நலன்விரும்பிகள் மற்றும் பொது நிறுவனங்கள் பார்வையிட முடிவதால் பாடசாலையின் பண்புத் தரத்தினையும் அறிந்து கொள்ளவும் முடியும்.',
    en: 'Because the school\'s academic activities, co-curricular activities, and activities for social harmony—as well as students\' learning achievements and co-curricular achievements—can all be viewed through this platform/website by the school\'s alumni ("sons"), well-wishers, and public institutions living across the world, it will also be possible to understand the quality standard of the school.',
  },
  {
    ta: 'பாடசாலையைச் சமூகத்தின் மேல்நோக்கிய அசைவுக்கும் சமூக தலையாயத்துக்கும் பங்காற்றுவதாயுள்ள இத்தளத்தின் செயற்பாடுகள் தொடர்பில் மகிழ்வடைவதோடு அதன் பணி சிறக்கவும் கூறையுடை வேண்டுகின்றேன்.',
    en: 'While being delighted about the activities of this platform/website that contribute to the upward mobility of the school in society and to social leadership, I wish/request that its work flourish and succeed',
  },
];

export const DEPUTY_PRINCIPALS: DeputyPrincipal[] = [
  { name: '—', role: { ta: 'பிரதி அதிபர்', en: 'Deputy Principal' } },
  { name: '—', role: { ta: 'உதவி அதிபர்', en: 'Assistant Principal' } },
];

export const PAST_PRINCIPALS: PastPrincipal[] = [
  {
    period: { ta: '1878.03.05', en: '1878.03.05' },
    name: {
      ta: 'பிரம்ம ஸ்ரீ முருகேசு ஐயர் வெங்கடாசல ஐயர் (ஸ்தாபகர்)',
      en: 'Brahma Sri Murugesu Iyer Venkatachala Iyer (Founder)',
    },
  },
  { period: { ta: '—', en: '—' }, name: { ta: 'திரு கதிரேசு', en: 'Mr. Kathiresu' } },
  { period: { ta: '—', en: '—' }, name: { ta: 'திரு எஸ்.சின்னையா', en: 'Mr. S. Sinniah' } },
  { period: { ta: '—', en: '—' }, name: { ta: 'திரு மு.பெரியதம்பி', en: 'Mr. M. Periyathamby' } },
  {
    period: { ta: '1956 – 1970', en: '1956 – 1970' },
    name: { ta: 'திரு பொ.குமாரசுவாமி', en: 'Mr. P. Kumaraswamy' },
  },
  {
    period: { ta: '1970 – 1972', en: '1970 – 1972' },
    name: {
      ta: 'திரு செ.நாகலிங்கம் – பதிலதிபர்',
      en: 'Mr. S. Nagalingam (Acting Principal)',
    },
  },
  {
    period: { ta: '1973 – 1981.05.24', en: '1973 – 1981.05.24' },
    name: { ta: 'திரு செ.நடராசா', en: 'Mr. S. Nadarajah' },
  },
  {
    period: { ta: '1981.05.25 – 1983.11.15', en: '1981.05.25 – 1983.11.15' },
    name: {
      ta: 'திருமதி S.முருகையா – பதிலதிபர்',
      en: 'Mrs. S. Murugiah (Acting Principal)',
    },
  },
  {
    period: { ta: '1983.11.16 – 1985.12.02', en: '1983.11.16 – 1985.12.02' },
    name: { ta: 'திரு வ.நடராசா', en: 'Mr. V. Nadarajah' },
  },
  {
    period: { ta: '1985.12.03 – 1986.01.27', en: '1985.12.03 – 1986.01.27' },
    name: { ta: 'திருமதி S.முருகையா', en: 'Mrs. S. Murugiah' },
  },
  {
    period: { ta: '1986.01.10 – 1989.06.01', en: '1986.01.10 – 1989.06.01' },
    name: { ta: 'திரு க.சொக்கலிங்கம்', en: 'Mr. K. Sockalingam' },
  },
  {
    period: { ta: '1988.06.01 – 1990.12.08', en: '1988.06.01 – 1990.12.08' },
    name: { ta: 'திரு பொ.கதிர்காமநாதன்', en: 'Mr. P. Kathirkamanathan' },
  },
  {
    period: { ta: '1990.12.08 – 2005.03.24', en: '1990.12.08 – 2005.03.24' },
    name: { ta: 'செல்வி பா.மார்க்கண்டு', en: 'Miss B. Markandu' },
  },
  {
    period: { ta: '2005.03.24 – 2006.01.09', en: '2005.03.24 – 2006.01.09' },
    name: {
      ta: 'திரு இ.அருணகிரிநாதன் – பதிலதிபர்',
      en: 'Mr. E. Arunagirinathan (Acting Principal)',
    },
  },
  {
    period: { ta: '2006.01.10 – 2012.07.06', en: '2006.01.10 – 2012.07.06' },
    name: { ta: 'திரு சு.சண்முககுமார்', en: 'Mr. S. Shanmugakumar' },
  },
  {
    period: { ta: '2012.07.07 – 2012.09.09', en: '2012.07.07 – 2012.09.09' },
    name: {
      ta: 'திரு இ.அருணகிரிவாசன் – பதிலதிபர்',
      en: 'Mr. E. Arunagirivasan (Acting Principal)',
    },
  },
  {
    period: { ta: '2012.09.10 – 2015.07.02', en: '2012.09.10 – 2015.07.02' },
    name: { ta: 'திரு க.தவகீஸ்வரன்', en: 'Mr. K. Thavakeeswaran' },
  },
  {
    period: { ta: '2015.07.02 – 2016.06.07', en: '2015.07.02 – 2016.06.07' },
    name: { ta: 'திரு நா.சிவனேசன்', en: 'Mr. N. Sivanesan' },
  },
  {
    period: { ta: '2016.06.07 – 2016.07.01', en: '2016.06.07 – 2016.07.01' },
    name: {
      ta: 'திரு இ.அருணகிரிவாசன் – பதிலதிபர்',
      en: 'Mr. E. Arunagirivasan (Acting Principal)',
    },
  },
  {
    period: { ta: '2016.07.01 – 2020.02.11', en: '2016.07.01 – 2020.02.11' },
    name: { ta: 'திரு செ.மோகநாதன்', en: 'Mr. S. Mohanathan' },
  },
  {
    period: { ta: '2020.02.11 – 2020.11.06', en: '2020.02.11 – 2020.11.06' },
    name: { ta: 'திருமதி ப.தியாகராஜா', en: 'Mrs. P. Thiyagarajah' },
  },
  {
    period: { ta: '2020.11.06 – இன்று வரை', en: '2020.11.06 – Present' },
    name: { ta: 'திரு ந.தயாளன்', en: 'Mr. N. Thayalan' },
  },
];

export const TEACHING_STAFF: StaffMember[] = [
  { name: 'Mrs.R.Sivasithamparam', qualifications: 'B.BA(Hons), M.Ed., PGDE, SLTS-I' },
  { name: 'Mrs.V.Nanthakumar', qualifications: 'B.A (Spe-Geo), PGDE, SLTS-I' },
  { name: 'Mr.S.Paramthillairajan', qualifications: 'B.Sc., PGDE SLTS-I' },
  { name: 'Mr.S.Jesuthasan', qualifications: 'English Trained (Diploma) SLTS-2 I' },
  { name: 'Miss.J.Niroja', qualifications: 'BSc, PGDE, MED, SLTS-2-II' },
  { name: 'Mr.G.Piragadeesh', qualifications: 'B.Ed, Dip in Teaching SLTS-I' },
  { name: 'Mrs.A.Uthayakumar', qualifications: 'BFA, PGDE, SLTS-I' },
  { name: 'Mrs.K.Rajendran', qualifications: 'B.A, Trained Agriculture, SLTS-I' },
  { name: 'Mr.S.Suganthan', qualifications: 'B.A, PGDE, Dip in Psycology, SLTS-2-I, MED' },
  { name: 'Mrs.S.Cumaran', qualifications: 'B.A (Hons), PGDE, M.Ed., SLTS-I' },
  { name: 'Mrs.A.Yogeswaran', qualifications: 'G.C.E (A/L), SLTS-I' },
  { name: 'Mrs.S.Chandrakumar', qualifications: 'B.A, Dip in Primary, PGDE SLTS-I' },
  { name: 'Mrs.S.Sanjeev', qualifications: 'B.Com(Acc), PGDE, MEd, M.A in public Administration, SLPS-III' },
  { name: 'Mrs.A.Senthilkumar', qualifications: 'B.A, M.Ed, PGDE, SLTS-I' },
  { name: 'Mrs.R.Thayaparan', qualifications: 'B.A, PGDE SLTS-I' },
  { name: 'Mrs.S.Thavasekaran', qualifications: 'G.C.E (A/L), Trained English, SLTS-2 I' },
  { name: 'Mrs.K.Ramanan', qualifications: 'G.C.E (A/L) Dip in Teaching, SLTS - I' },
  { name: 'Mr.G.Laguthas', qualifications: 'B.A, BFA, PGDE SLTS-I' },
  { name: 'Mrs.S.Yogamalar', qualifications: 'BSc, PGDE SLTS-I' },
  { name: 'Mrs.T.Makeepan', qualifications: 'G.C.E (A/L), Dip in Teaching SLTS-2 II' },
  { name: 'Mrs.T.Jegatheeswaran', qualifications: 'G.C.E (A/L) SLTS-2 II Primary-Trd' },
  { name: 'Mrs.M.Piragash', qualifications: 'G.C.E (A/L), Dip in Teaching SLTS – 2II' },
  { name: 'Mrs.C.J.R.T.Desmon', qualifications: 'B.A (Hons) Sociology, PGDE, Med SLTS I' },
  { name: 'Mrs.K.Krishnarajah', qualifications: 'B.A, PGDE SLTS I' },
  { name: 'Mrs.S.Balapuththiran', qualifications: 'B.Com(Hons), PGDE, MEd(Hons) SLTS I' },
  { name: 'Mr.B.Balakiritharan', qualifications: 'B.A (Hons), PGDE SLTS I' },
  { name: 'Mr.N.Nithiyalingam', qualifications: 'BSc, PGDE SLTS I' },
  { name: 'Mrs.V.Olivannan', qualifications: 'G.C.E (A/L), Traind Tamil SLTS I' },
  { name: 'Mr.T.Jegatheeswaran', qualifications: 'M.A in Political Science, LL.B (Hons), PGDE, P.G Dip in Tamil, J.P(WI), SLTS-I' },
  { name: 'Mrs.S.Anandajothy', qualifications: 'B.A, PGDE, SLTS-I' },
  { name: 'Mrs.S.Vasanthusha', qualifications: 'G.C.E (A/L), Dip in Teaching SLTS-2 II' },
  { name: 'Mr.P.Sivapatham', qualifications: 'G.C.E (A/L), Dip in Teaching SLTS-2 II' },
  { name: 'Mr.N.Kirupakaran', qualifications: 'B.Sc.(Hons) Specialized in Chemistry, PGDE, SLTS I' },
  { name: 'Mrs.B.Santhirakasan', qualifications: 'G.C.E (A/L), Dip in Teaching SLTS- I' },
  { name: 'Mrs.K.Aananthy', qualifications: 'Dip in Dance, PGDE, SLTS I' },
  { name: 'Mr.S.Sathiyaruban', qualifications: 'G.C.E(A/L) Trained Hindu SLTS-2 II' },
  { name: 'Mrs.T.Tharsika', qualifications: 'B.A(Hons) SLTS-3 I' },
  { name: 'Mrs.M.Veerasuthakaran', qualifications: 'NDT, BED, SLTS-2 II' },
  { name: 'Mr.G.Ubenthiran', qualifications: 'B.Sc., PGDE, Med, SLTS-I' },
  { name: 'Mrs.J.Renuga', qualifications: 'B.A(Hons Psyspl), PGDE, SLTS-2 I' },
  { name: 'Mr.N.Ramanan', qualifications: 'G.C.E(A/L) Trained Maths SLTS-I' },
  { name: 'Mr.T.Baheeratharaj', qualifications: 'B.B.M, HNDA, PGDE, Med, MA (P.D.S), SLTS-2 I' },
  { name: 'Mrs.T.Kanthavanachelvan', qualifications: 'Dip in Music, PGDE, SLTS I' },
  { name: 'Mr.K.Chandrakumar', qualifications: 'B.A, B.Ed, SLTS I' },
  { name: 'Mrs.T.Suthamathy', qualifications: 'NDT(Primary), B.A, PGDE, Med, SLTS- I' },
  { name: 'Mrs.N.Piramila', qualifications: 'B.A, SLTS-2 II' },
  { name: 'Mrs.V.Purusothman', qualifications: 'B.Sc, PGDE, SLTS-2 I' },
  { name: 'Mrs.K.Kajenthini', qualifications: 'B.A, B.Ed, SLTS-2 II' },
];

export const NON_ACADEMIC_STAFF: StaffMember[] = [
  {
    name: 'Mr.M.Jasinthan',
    role: {
      ta: 'விளையாட்டுப் பயிற்றுவிப்பாளர்',
      en: 'Sports Coach',
    },
    qualifications: 'B.A (Hons), Dip in Sports Science',
  },
  {
    name: 'Mrs.D.Yogarajah',
    qualifications: 'Grade II',
  },
];
