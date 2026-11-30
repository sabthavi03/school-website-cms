import { Maximize2 } from 'lucide-react';
import { useState } from 'react';
import { PageHeroBanner } from '../components/common/PageHeroBanner';
import { SafeImage } from '../components/common/SafeImage';
import { AlbumCard } from '../components/gallery/AlbumCard';
import { PhotoLightbox } from '../components/gallery/PhotoLightbox';
import { useSchoolContent } from '../context/SchoolContentContext';
import { useSitePreferences } from '../context/SitePreferencesContext';
import { PhotoItem } from '../types/school';

interface GalleryPageProps {
  onNavigate: (path: string) => void;
}

export function GalleryPage({ onNavigate }: GalleryPageProps) {
  const { pick, t } = useSitePreferences();
  const { albums, pageBanners } = useSchoolContent();
  const banner = pageBanners.gallery;
  const [viewMode, setViewMode] = useState<'albums' | 'all-photos'>('albums');
  const [selectedAlbumSlug, setSelectedAlbumSlug] = useState<string>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visiblePhotos: (PhotoItem & { albumTitle: string })[] = albums
    .filter((album) => selectedAlbumSlug === 'all' || album.slug === selectedAlbumSlug)
    .flatMap((album) =>
      album.photos.map((photo) => ({
        ...photo,
        caption: {
          ta: `${album.title.ta} · ${album.dateLabel.ta}`,
          en: `${album.title.en} · ${album.dateLabel.en}`,
        },
        albumTitle: pick(album.title),
      }))
    );

  return (
    <div>
      <PageHeroBanner
        title={pick(banner.title)}
        description={pick(banner.description)}
        imageSrc={banner.imageSrc}
      />

      <div className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-end gap-4 mb-8">

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#f4f9fe] dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 self-start font-sans text-xs shrink-0 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode('albums')}
              className={`px-3.5 py-2 rounded-lg font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'albums'
                  ? 'bg-[#1739a6] dark:bg-sky-500 text-white dark:text-slate-950 shadow-xs'
                  : 'text-[#0b2a6f] dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              {t('நிகழ்வு அல்பங்கள்', 'Event Albums')} ({albums.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all-photos')}
              className={`px-3.5 py-2 rounded-lg font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'all-photos'
                  ? 'bg-[#1739a6] dark:bg-sky-500 text-white dark:text-slate-950 shadow-xs'
                  : 'text-[#0b2a6f] dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              {t('அனைத்துப் படங்களும்', 'All Photos')} (
              {albums.reduce((acc, a) => acc + a.photos.length, 0)})
            </button>
          </div>
        </div>

        {albums.length === 0 ? (
          <p className="py-12 text-center rounded-2xl font-sans text-sm text-stone-500 dark:text-slate-400 border border-[#cfe3f6] dark:border-slate-800 bg-[#f4f9fe] dark:bg-slate-900">
            {t('தற்போது புகைப்பட அல்பங்கள் எதுவும் பதிவிடப்படவில்லை.', 'No photo albums published yet.')}
          </p>
        ) : viewMode === 'albums' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {albums.map((album, idx) => (
              <AlbumCard
                key={album.docId || album.id}
                album={album}
                featured={idx === 0}
                onSelect={(slug) => onNavigate(`/album/${slug}`)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2 font-sans text-xs">
              <button
                type="button"
                onClick={() => setSelectedAlbumSlug('all')}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg border transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedAlbumSlug === 'all'
                    ? 'bg-[#0b2a6f] dark:bg-sky-500 text-white dark:text-slate-950 border-[#0b2a6f] dark:border-sky-500 shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-[#0b2a6f] dark:text-slate-300 border-[#cfe3f6] dark:border-slate-700 hover:border-[#5aa9e6] dark:hover:border-sky-400 hover:bg-[#eaf4fd] dark:hover:bg-slate-800'
                }`}
              >
                {t('அனைத்தும்', 'All Events')}
              </button>
              {albums.map((album) => (
                <button
                  key={album.docId || album.id}
                  type="button"
                  onClick={() => setSelectedAlbumSlug(album.slug)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-lg border transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedAlbumSlug === album.slug
                      ? 'bg-[#0b2a6f] dark:bg-sky-500 text-white dark:text-slate-950 border-[#0b2a6f] dark:border-sky-500 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-[#0b2a6f] dark:text-slate-300 border-[#cfe3f6] dark:border-slate-700 hover:border-[#5aa9e6] dark:hover:border-sky-400 hover:bg-[#eaf4fd] dark:hover:bg-slate-800'
                  }`}
                >
                  {pick(album.title)}
                </button>
              ))}
            </div>

            <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
              {visiblePhotos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="break-inside-avoid mb-5 group relative block w-full rounded-2xl border border-[#cfe3f6] dark:border-slate-800 overflow-hidden bg-[#eaf4fd] dark:bg-slate-900 text-left hover:border-[#5aa9e6] dark:hover:border-sky-400 hover:shadow-lg transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400"
                  aria-label={`${pick(photo.alt)} - ${t('பெரிதாக்கிப் பார்க்க', 'View full size')}`}
                >
                  <SafeImage
                    src={photo.src}
                    alt={pick(photo.alt)}
                    optimizeWidth={900}
                    loading="lazy"
                    className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b2a6f]/85 via-transparent to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-end justify-between p-4">
                    <span className="font-sans text-xs text-white font-medium line-clamp-1 pr-2">
                      {photo.albumTitle}
                    </span>
                    <span className="w-9 h-9 rounded-lg flex items-center justify-center bg-white/95 text-[#0b2a6f] shrink-0">
                      <Maximize2 className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <PhotoLightbox
        photos={visiblePhotos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
    </div>
  );
}
