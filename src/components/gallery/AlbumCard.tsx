import { ArrowRight } from 'lucide-react';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { GalleryAlbum } from '../../types/school';
import { SafeImage } from '../common/SafeImage';

interface AlbumCardProps {
  album: GalleryAlbum;
  onSelect: (slug: string) => void;
  featured?: boolean;
}

export function AlbumCard({ album, onSelect, featured = false }: AlbumCardProps) {
  const { pick, t } = useSitePreferences();
  const title = pick(album.title);

  return (
    <button
      type="button"
      onClick={() => onSelect(album.slug)}
      className={`group block w-full text-left rounded-2xl border border-[#cfe3f6] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-[#5aa9e6] dark:hover:border-sky-400 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400 ${
        featured ? 'md:col-span-2' : ''
      }`}
    >
      <div className={`relative overflow-hidden bg-[#eaf4fd] dark:bg-slate-800 ${featured ? 'h-72 sm:h-80' : 'h-60'}`}>
        <SafeImage
          src={album.coverSrc}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b2a6f]/80 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300" />

        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white font-sans text-xs">
          <span className="tabular-nums text-sky-100">
            {pick(album.dateLabel)} · {album.photos.length} {t('படங்கள்', 'Photos')}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
            <span>{t('பார்க்க', 'View Album')}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <h3 className="font-serif font-bold text-[#0b2a6f] dark:text-sky-100 text-lg leading-snug group-hover:text-[#1739a6] dark:group-hover:text-sky-300 transition-colors">
          {title}
        </h3>
      </div>
    </button>
  );
}
