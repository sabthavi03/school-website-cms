import {
  BarChart3,
  Bell,
  BookOpen,
  ExternalLink,
  FileText,
  GraduationCap,
  Home,
  Image as ImageIcon,
  Images,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  PanelTop,
  Phone,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useCallback, useState } from 'react';
import {
  CmsAboutHistoryPanel,
  CmsContactAndAccessPanel,
  CmsStudentsClubsPanel,
} from '../components/cms/CmsCampusLifeAndAccessSection';
import { CmsBannersAndNavPanel } from '../components/cms/CmsBannersAndNavSection';
import {
  CmsHomeHeroPanel,
  CmsOverviewPanel,
  CmsSlideshowPanel,
  CmsTabId,
} from '../components/cms/CmsHomeAndSlidesSection';
import {
  CmsGalleryPanel,
  CmsNoticesPanel,
} from '../components/cms/CmsNoticesAndGallerySection';
import { CmsStaffPanel } from '../components/cms/CmsStaffAndPrincipalSection';
import {
  CmsSectionsPanel,
  CmsStatisticsPanel,
} from '../components/cms/CmsStatisticsAndSectionsPanel';
import { CmsFeedbackBanner } from '../components/cms/CmsUiPrimitives';
import { PageHeroBanner } from '../components/common/PageHeroBanner';
import { SafeImage } from '../components/common/SafeImage';
import { OWNER_ADMIN_EMAIL, useSchoolContent } from '../context/SchoolContentContext';
import { useSitePreferences } from '../context/SitePreferencesContext';
import { isFirebaseConfigured } from '../lib/firebase';

interface CmsPageProps {
  onNavigate: (path: string) => void;
}

export function CmsPage({ onNavigate }: CmsPageProps) {
  const { t } = useSitePreferences();
  const {
    settings,
    user,
    authLoading,
    isAuthorizedTeacher,
    firestorePermissionDenied,
    signInWithGoogle,
    signOutUser,
  } = useSchoolContent();

  const [activeTab, setActiveTab] = useState<CmsTabId>('overview');
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [signingIn, setSigningIn] = useState(false);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    setStatus({ type, message });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSignIn = async () => {
    setSigningIn(true);
    setStatus(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      notify(
        'error',
        err instanceof Error
          ? err.message
          : t('Google உள்நுழைவு தோல்வியடைந்தது.', 'Could not sign in with Google.')
      );
    } finally {
      setSigningIn(false);
    }
  };

  const navItems: { id: CmsTabId; labelTa: string; labelEn: string; icon: typeof Home }[] = [
    { id: 'overview', labelTa: 'முகப்புப் பார்வை', labelEn: 'Overview', icon: LayoutDashboard },
    { id: 'home', labelTa: 'முகப்புப் படம் & அதிபர்', labelEn: 'Home Hero & Principal', icon: Home },
    { id: 'statistics', labelTa: 'புள்ளிவிவரம் & பரீட்சைப் பெறுபேறு', labelEn: 'Statistics & Exam Results', icon: BarChart3 },
    { id: 'banners', labelTa: 'பக்கத் தலைப்புப் படங்கள்', labelEn: 'Page Banner Photos', icon: PanelTop },
    { id: 'sections', labelTa: 'மாணவர் ஒழுக்க விதிகள்', labelEn: 'Student Code of Conduct', icon: FileText },
    { id: 'slideshow', labelTa: 'முகப்பு படக்காட்சி', labelEn: 'Slideshow', icon: ImageIcon },
    { id: 'notices', labelTa: 'அறிவித்தல்கள்', labelEn: 'Notices', icon: Bell },
    { id: 'gallery', labelTa: 'புகைப்பட அல்பங்கள்', labelEn: 'Photo Gallery', icon: Images },
    { id: 'staff', labelTa: 'அதிபர் & ஆசிரியர்கள்', labelEn: 'Principal & Staff', icon: Users },
    { id: 'about', labelTa: 'வரலாற்று மைல்கற்கள்', labelEn: 'Historical Milestones', icon: BookOpen },
    { id: 'students-clubs', labelTa: 'மாணவர் & கழகங்கள்', labelEn: 'Students & Clubs', icon: GraduationCap },
    { id: 'contact-access', labelTa: 'தொடர்பு & ஆசிரியர் அனுமதி', labelEn: 'Contact & Access', icon: Phone },
  ];

  const cmsBanner = (
    <PageHeroBanner
      compact
      title={t('ஆசிரியர் உள்ளடக்க நிர்வாகம்', 'Staff Content Manager')}
      description={t(
        'அறிவித்தல்கள், படங்கள், புள்ளிவிவரங்கள் மற்றும் பாடசாலைத் தகவல்களை நேரடியாக நிர்வகிக்கவும்.',
        'Manage notices, photo albums, statistics, and school details securely in real time.'
      )}
      imageSrc={settings.heroImage}
    />
  );

  if (authLoading) {
    return (
      <div>
        {cmsBanner}
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 animate-spin text-[#1739a6] dark:text-sky-400" />
          <p className="font-sans text-sm text-stone-500 dark:text-slate-400">
            {t('சரிபார்க்கிறது...', 'Checking teacher session...')}
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        {cmsBanner}
        <div className="py-12 sm:py-16 px-4">
          <div className="max-w-lg mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-8 sm:p-10 space-y-6 text-center shadow-xs">
          <div className="w-16 h-16 mx-auto rounded-full overflow-hidden shadow-sm">
            <SafeImage src={settings.logoSrc} alt={settings.nameEn} className="w-full h-full object-cover" />
          </div>

          <div className="space-y-2">
            <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 block">
              {t('ஆசிரியர் உள்ளடக்க நிர்வாகம்', 'Staff Content Management System')}
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0b2a6f] dark:text-sky-100">
              {t('ஆசிரியர் உள்நுழைவு', 'Teacher Sign In')}
            </h1>
            <p className="font-sans text-sm text-stone-600 dark:text-slate-300 leading-relaxed pt-1">
              {t(
                'அறிவித்தல்கள், புகைப்படங்கள், ஆசிரியர் விபரங்கள் மற்றும் பாடசாலைத் தகவல்களை எளிதாக மாற்ற உங்கள் Google கணக்கின் மூலம் உள்நுழையவும்.',
                'Sign in with your authorized Google account to post notices, upload event photos, and update school information—no technical skills needed.'
              )}
            </p>
          </div>

          <CmsFeedbackBanner status={status} onClear={() => setStatus(null)} />

          {!isFirebaseConfigured && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-left font-sans text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
              {t(
                'Firebase அமைப்புகள் இன்னும் சேர்க்கப்படவில்லை. CMS உள்நுழைவை இயக்க .env கோப்பில் VITE_FIREBASE_* விவரங்களைச் சேர்க்கவும்.',
                'Firebase credentials are currently using safe placeholders. Populate VITE_FIREBASE_* in .env (or connect Firebase) to enable teacher sign-in and live CMS editing.'
              )}
            </div>
          )}

          <div className="space-y-3 pt-2">
            <button
              type="button"
              disabled={signingIn || !isFirebaseConfigured}
              onClick={handleSignIn}
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 disabled:hover:translate-y-0 text-white px-6 py-3.5 font-sans text-sm font-bold cursor-pointer transition-all duration-200"
            >
              {signingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>
                {signingIn
                  ? t('உள்நுழைகிறது...', 'Signing in...')
                  : t('Google கணக்கால் உள்நுழையவும்', 'Sign in with Google')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full rounded-lg px-4 py-2.5 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#0b2a6f] dark:text-sky-200 hover:bg-[#f4f9fe] dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              {t('பொது இணையதளத்திற்குத் திரும்பு', 'Return to Public Website')}
            </button>
          </div>
        </div>
      </div>
      </div>
    );
  }

  if (!isAuthorizedTeacher) {
    return (
      <div>
        {cmsBanner}
        <div className="py-12 sm:py-16 px-4">
          <div className="max-w-lg mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-8 space-y-5 text-center shadow-xs">
          <div className="w-12 h-12 mx-auto rounded-xl flex items-center justify-center bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#0b2a6f] dark:text-sky-100">
            {!user.emailVerified
              ? t('மின்னஞ்சல் சரிபார்ப்பு தேவை', 'Email Verification Required')
              : t('ஆசிரியர் அனுமதி தேவை', 'Teacher Access Pending')}
          </h1>
          <p className="font-sans text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
            {!user.emailVerified
              ? t(
                  `நீங்கள் உள்நுழைந்துள்ள மின்னஞ்சல் (${user.email}) Google-ஆல் இன்னும் சரிபார்க்கப்படவில்லை. சரிபார்க்கப்பட்ட Google கணக்கின் மூலம் உள்நுழையவும்.`,
                  `Your signed-in account (${user.email}) does not have a verified email address. Please sign in with a verified Google account to edit the website.`
                )
              : t(
                  `நீங்கள் உள்நுழைந்துள்ள மின்னஞ்சல் (${user.email}) இன்னும் ஆசிரியர் பட்டியலில் சேர்க்கப்படவில்லை. பாடசாலை நிர்வாகியிடம் (${OWNER_ADMIN_EMAIL}) உங்கள் மின்னஞ்சலை ஆசிரியர் அனுமதிப் பட்டியலில் சேர்க்குமாறு கோரவும்.`,
                  `Your Google account (${user.email}) is not yet on the authorized staff list. Please ask the school administrator (${OWNER_ADMIN_EMAIL}) to add your email under Contact & Access.`
                )}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md text-white px-4 py-2.5 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('வேறு கணக்கால் உள்நுழையவும்', 'Switch Google Account')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="rounded-lg px-4 py-2.5 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#0b2a6f] dark:text-sky-200 hover:bg-[#f4f9fe] dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              {t('முகப்புக்குச் செல்', 'Back to Website')}
            </button>
          </div>
        </div>
      </div>
      </div>
    );
  }

  const currentNav = navItems.find((i) => i.id === activeTab);

  return (
    <div>
      {cmsBanner}
      <div className="py-8 sm:py-10 bg-[#f4f9fe]/60 dark:bg-slate-950 min-h-[calc(100vh-260px)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Top Workspace Header */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div>
            <span className="font-sans text-[11px] font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 block">
              {t('ஆசிரியர் உள்ளடக்க நிர்வாகம்', 'Staff Content Manager')} /{' '}
              {currentNav ? t(currentNav.labelTa, currentNav.labelEn) : ''}
            </span>
            <h1 className="font-serif text-xl sm:text-2xl font-bold text-[#0b2a6f] dark:text-sky-100 mt-0.5">
              {currentNav ? t(currentNav.labelTa, currentNav.labelEn) : ''}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-sans text-xs text-stone-500 dark:text-slate-400 mr-1">
              {user.email}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#0b2a6f] dark:text-sky-200 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{t('இணையதளத்தைப் பார்', 'View Live Site')}</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-stone-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-950/30 hover:border-red-200 dark:hover:border-red-900/60 hover:text-red-700 dark:hover:text-red-400 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('வெளியேறு', 'Sign Out')}</span>
            </button>
          </div>
        </div>

        <CmsFeedbackBanner status={status} onClear={() => setStatus(null)} />

        {firestorePermissionDenied && (
          <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs font-sans text-amber-900 dark:text-amber-200 leading-relaxed">
            {t(
              'Firestore பாதுகாப்பு விதிகள் (firestore.rules) இன்னும் Firebase Console-இல் வெளியிடப்படவில்லை. நேரடித் தரவுகளைப் படிக்கவும் சேமிக்கவும் Firebase Console → Firestore Database → Rules பகுதியில் firestore.rules விதிகளை வெளியிடவும்.',
              'Firestore returned permission-denied on this database. Please publish the firestore.rules file in Firebase Console → Firestore Database → Rules so live content reads and CMS saves work.'
            )}
          </div>
        )}

        {/* Mobile Tab Selector */}
        <div className="lg:hidden flex overflow-x-auto gap-1.5 pb-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setStatus(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 border font-sans text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-[#1739a6] border-[#1739a6] text-white shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-[#cfe3f6] dark:border-slate-800 text-[#0b2a6f] dark:text-slate-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t(item.labelTa, item.labelEn)}</span>
              </button>
            );
          })}
        </div>

        {/* Desktop Sidebar + Workspace */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <aside className="hidden lg:block w-64 shrink-0 rounded-2xl bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-2 space-y-1 sticky top-32 shadow-xs">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setStatus(null);
                  }}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left font-sans text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-[#1739a6] text-white dark:bg-sky-500 dark:text-slate-950 shadow-xs'
                      : 'text-[#0b2a6f] dark:text-slate-300 hover:bg-[#f4f9fe] dark:hover:bg-slate-800 hover:translate-x-0.5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t(item.labelTa, item.labelEn)}</span>
                </button>
              );
            })}
          </aside>

          <main className="flex-1 min-w-0 w-full">
            {activeTab === 'overview' && (
              <CmsOverviewPanel onSelectTab={setActiveTab} notify={notify} />
            )}
            {activeTab === 'home' && <CmsHomeHeroPanel notify={notify} />}
            {activeTab === 'statistics' && <CmsStatisticsPanel notify={notify} />}
            {activeTab === 'banners' && <CmsBannersAndNavPanel notify={notify} />}
            {activeTab === 'sections' && <CmsSectionsPanel notify={notify} />}
            {activeTab === 'slideshow' && <CmsSlideshowPanel notify={notify} />}
            {activeTab === 'notices' && <CmsNoticesPanel notify={notify} />}
            {activeTab === 'gallery' && <CmsGalleryPanel notify={notify} />}
            {activeTab === 'staff' && <CmsStaffPanel notify={notify} />}
            {activeTab === 'about' && <CmsAboutHistoryPanel notify={notify} />}
            {activeTab === 'students-clubs' && <CmsStudentsClubsPanel notify={notify} />}
            {activeTab === 'contact-access' && <CmsContactAndAccessPanel notify={notify} />}
          </main>
        </div>
      </div>
    </div>
    </div>
  );
}
