import { ArrowLeft, Maximize2 } from 'lucide-react';
import { useState } from 'react';
import { PageHeroBanner } from '../components/common/PageHeroBanner';
import { SafeImage } from '../components/common/SafeImage';
import { PhotoLightbox } from '../components/gallery/PhotoLightbox';
import { useSchoolContent } from '../context/SchoolContentContext';
import { useSitePreferences } from '../context/SitePreferencesContext';

interface AlbumDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function AlbumDetailPage({ slug, onNavigate }: AlbumDetailPageProps) {
  const { pick, t } = useSitePreferences();
  const { albums, pageBanners } = useSchoolContent();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const album = albums.find((a) => a.slug === slug);

  if (!album) {
    return (
      <div>
        <PageHeroBanner
          title={t('புகைப்பட அல்பம் கிடைக்கவில்லை', 'Photo Album Not Found')}
          description={t(
            'நீங்கள் தேடிய புகைப்பட அல்பம் கிடைக்கவில்லை. புகைப்படத் தொகுப்புப் பக்கத்திற்குத் திரும்பவும்.',
            'The requested album could not be found. Please return to the photo gallery.'
          )}
          imageSrc={pageBanners.gallery.imageSrc}
        />
        <div className="py-10 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <button
              type="button"
              onClick={() => onNavigate('/gallery')}
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-transparent hover:border-[#cfe3f6] dark:hover:border-slate-700 hover:bg-[#f4f9fe] dark:hover:bg-slate-800 font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 hover:text-[#0b2a6f] dark:hover:text-sky-200 transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" />
              <span>{t('புகைப்பட காப்பகம்', 'Photo Gallery')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeroBanner
        title={pick(album.title)}
        description={`${pick(album.dateLabel)} · ${album.photos.length} ${t('படங்கள்', 'Photos')}`}
        imageSrc={album.coverSrc || pageBanners.gallery.imageSrc}
      />

      <div className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/gallery')}
              className="group inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border border-[#cfe3f6] dark:border-slate-700 hover:border-[#5aa9e6] dark:hover:border-sky-400 hover:bg-[#f4f9fe] dark:hover:bg-slate-800 font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 hover:text-[#0b2a6f] dark:hover:text-sky-200 transition-all duration-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" />
              <span>{t('புகைப்பட காப்பகம்', 'Photo Gallery')}</span>
            </button>
            <span className="font-sans text-xs text-stone-600 dark:text-slate-400 tabular-nums">
              {album.photos.length} {t('படங்கள்', 'Photos')}
            </span>
          </div>

          <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
            {album.photos.map((photo, index) => {
              const caption = pick(photo.caption).trim() || pick(photo.alt).trim();
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="break-inside-avoid mb-5 group relative block w-full overflow-hidden rounded-2xl border border-[#cfe3f6] dark:border-slate-800 bg-[#eaf4fd] dark:bg-slate-900 text-left hover:border-[#5aa9e6] dark:hover:border-sky-400 hover:shadow-lg transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400"
                  aria-label={`${caption || pick(album.title)} - ${t('பெரிதாக்கிப் பார்க்க', 'Enlarge photo')}`}
                >
                  <SafeImage
                    src={photo.src}
                    alt={pick(photo.alt)}
                    optimizeWidth={index === 0 ? 1200 : 900}
                    loading="lazy"
                    className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b2a6f]/85 via-[#0b2a6f]/15 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-end justify-between gap-3 p-4">
                    <span className="font-sans text-xs text-white font-medium line-clamp-2">
                      {caption}
                    </span>
                    <span className="w-9 h-9 rounded-lg flex items-center justify-center bg-white/95 text-[#0b2a6f] shadow-sm shrink-0">
                      <Maximize2 className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <PhotoLightbox
        photos={album.photos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
