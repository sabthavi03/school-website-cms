import { useEffect } from 'react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { resolveCampusImageSrc } from '../../utils/campusAssets';

interface DocumentHeadUpdaterProps {
  pathname: string;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalHref(url: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function toAbsoluteUrl(src: string | undefined, origin: string): string {
  const resolved = resolveCampusImageSrc(src) || '/favicon-192x192.png';
  if (/^https?:\/\//i.test(resolved)) return resolved;
  if (resolved.startsWith('data:')) return `${origin}/favicon-192x192.png`;
  return `${origin}${resolved.startsWith('/') ? resolved : `/${resolved}`}`;
}

export function DocumentHeadUpdater({ pathname }: DocumentHeadUpdaterProps) {
  const { language, pick, t } = useSitePreferences();
  const { settings, pageBanners, notices, albums } = useSchoolContent();

  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    const origin = window.location.origin;
    const siteName = language === 'ta' ? settings.nameTa : settings.nameEn;
    const fullBrand = `${settings.nameEn} | ${settings.nameTa}`;

    let title = fullBrand;
    let description = pick(settings.heroDescription);
    let imageSrc = settings.heroImage;

    if (pathname === '/about') {
      title = `${pick(pageBanners.about.title)} | ${siteName}`;
      description = pick(pageBanners.about.description);
      imageSrc = pageBanners.about.imageSrc;
    } else if (pathname === '/administration') {
      title = `${pick(pageBanners.administration.title)} | ${siteName}`;
      description = pick(pageBanners.administration.description);
      imageSrc = pageBanners.administration.imageSrc;
    } else if (pathname === '/students') {
      title = `${pick(pageBanners.students.title)} | ${siteName}`;
      description = pick(pageBanners.students.description);
      imageSrc = pageBanners.students.imageSrc;
    } else if (pathname === '/extra-curricular') {
      title = `${pick(pageBanners['extra-curricular'].title)} | ${siteName}`;
      description = pick(pageBanners['extra-curricular'].description);
      imageSrc = pageBanners['extra-curricular'].imageSrc;
    } else if (pathname === '/gallery') {
      title = `${pick(pageBanners.gallery.title)} | ${siteName}`;
      description = pick(pageBanners.gallery.description);
      imageSrc = pageBanners.gallery.imageSrc;
    } else if (pathname.startsWith('/album/')) {
      const slug = decodeURIComponent(pathname.slice('/album/'.length));
      const album = albums.find((a) => a.slug === slug);
      if (album) {
        title = `${pick(album.title)} | ${siteName}`;
        description = `${pick(album.dateLabel)} · ${album.photos.length} ${t('படங்கள்', 'Photos')} — ${siteName}`;
        imageSrc = album.coverSrc || pageBanners.gallery.imageSrc;
      } else {
        title = `${t('புகைப்படத் தொகுப்பு', 'Photo Gallery')} | ${siteName}`;
        imageSrc = pageBanners.gallery.imageSrc;
      }
    } else if (pathname === '/notices') {
      title = `${pick(pageBanners.notices.title)} | ${siteName}`;
      description = pick(pageBanners.notices.description);
      imageSrc = pageBanners.notices.imageSrc;
    } else if (pathname.startsWith('/notice/')) {
      const slug = decodeURIComponent(pathname.slice('/notice/'.length));
      const notice = notices.find((n) => n.slug === slug);
      if (notice) {
        title = `${pick(notice.title)} | ${siteName}`;
        description = pick(notice.excerpt) || pick(notice.dateLabel);
        imageSrc = pageBanners.notices.imageSrc;
      } else {
        title = `${t('அறிவிப்பு பலகை', 'Notice Board')} | ${siteName}`;
        imageSrc = pageBanners.notices.imageSrc;
      }
    } else if (pathname === '/contact') {
      title = `${pick(pageBanners.contact.title)} | ${siteName}`;
      description = pick(pageBanners.contact.description);
      imageSrc = pageBanners.contact.imageSrc;
    } else if (pathname === '/cms') {
      title = `${t('ஆசிரியர் உள்ளடக்க நிர்வாகம்', 'Staff Content Manager')} | ${siteName}`;
      description = t(
        'கோண்டாவில் இந்துக் கல்லூரி ஆசிரியர் உள்ளடக்க நிர்வாகத் தளம்.',
        'Kondavil Hindu College authorized staff content management portal.'
      );
    }

    const cleanDescription = description.replace(/\s+/g, ' ').trim().slice(0, 200);
    const canonicalUrl = `${origin}${pathname === '/' ? '/' : pathname}`;
    const ogImage = toAbsoluteUrl(imageSrc, origin);

    document.documentElement.lang = language === 'ta' ? 'ta-LK' : 'en-LK';
    document.title = title;
    setCanonicalHref(canonicalUrl);
    setMetaTag('name', 'description', cleanDescription);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', cleanDescription);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', cleanDescription);
    setMetaTag('name', 'twitter:image', ogImage);
  }, [albums, language, notices, pageBanners, pathname, pick, settings, t]);

  return null;
}
