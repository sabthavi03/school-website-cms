import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { TouchEvent, useEffect, useRef, useState } from 'react';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { PhotoItem } from '../../types/school';
import { SafeImage } from '../common/SafeImage';

interface PhotoLightboxProps {
  photos: PhotoItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (newIndex: number) => void;
}

export function PhotoLightbox({
  photos,
  activeIndex,
  onClose,
  onChangeIndex,
}: PhotoLightboxProps) {
  const { language, pick, t } = useSitePreferences();
  const [isZoomed, setIsZoomed] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const thumbContainerRef = useRef<HTMLDivElement | null>(null);
  const isOpen = activeIndex !== null && photos.length > 0;
  const total = photos.length;

  useEffect(() => {
    setIsZoomed(false);
    if (activeIndex !== null && thumbContainerRef.current) {
      const btn = thumbContainerRef.current.children[activeIndex] as HTMLElement | undefined;
      btn?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeIndex]);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeIndex((activeIndex - 1 + total) % total);
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeIndex((activeIndex + 1) % total);
      }
      if (e.key === '+' || e.key === '=' || e.key === ' ') {
        e.preventDefault();
        setIsZoomed((z) => !z);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activeIndex, total, onClose, onChangeIndex]);

  if (!isOpen || activeIndex === null) return null;

  const currentPhoto = photos[activeIndex];
  const altText = pick(currentPhoto.alt);
  const primaryCaption =
    pick(currentPhoto.caption).trim() || altText.trim();
  const secondaryRaw =
    language === 'ta'
      ? currentPhoto.caption?.en?.trim() || currentPhoto.alt?.en?.trim() || ''
      : currentPhoto.caption?.ta?.trim() || currentPhoto.alt?.ta?.trim() || '';
  const secondaryCaption =
    secondaryRaw && secondaryRaw !== primaryCaption ? secondaryRaw : '';

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) {
      onChangeIndex((activeIndex + (dx < 0 ? 1 : -1) + total) % total);
    }
    touchStartX.current = null;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('புகைப்படக் காட்சிப் பெட்டி', 'Photo Lightbox')}
      className="fixed inset-0 z-50 bg-[#040d24]/95 backdrop-blur-md animate-lightbox-in flex flex-col justify-between p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex items-center justify-between text-white font-sans text-xs sm:text-sm shrink-0">
        <span className="text-sky-200 tabular-nums font-medium">
          {activeIndex + 1} / {total}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsZoomed((z) => !z)}
            aria-label={isZoomed ? t('பெரிதாக்குதலை நீக்கு', 'Reset zoom') : t('படத்தைப் பெரிதாக்கு', 'Zoom photo')}
            className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center bg-white/10 hover:bg-white/25 hover:scale-105 text-white border border-white/20 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            {isZoomed ? (
              <ZoomOut className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ZoomIn className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('மூடு', 'Close')}
            className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center bg-white/10 hover:bg-white/25 hover:scale-105 text-white border border-white/20 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className="relative flex-1 flex items-center justify-center my-3 overflow-hidden"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex - 1 + total) % total)}
          aria-label={t('முந்தைய படம்', 'Previous photo')}
          className="absolute left-0 sm:left-2 z-20 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center bg-black/60 hover:bg-black/85 hover:scale-110 text-white border border-white/25 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          <ChevronLeft className="w-6 h-6" aria-hidden="true" />
        </button>

        <figure className="max-w-5xl max-h-full w-full flex flex-col items-center justify-center px-12 sm:px-16">
          <div className="overflow-auto max-h-[62vh] flex items-center justify-center rounded-xl">
            <SafeImage
              src={currentPhoto.src}
              alt={altText}
              optimizeWidth={1600}
              loading="eager"
              className={`max-h-[62vh] w-auto max-w-full rounded-xl object-contain border border-white/15 transition-transform duration-300 ${
                isZoomed ? 'scale-125 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
              }`}
            />
          </div>
          {(primaryCaption || secondaryCaption) && (
            <figcaption className="mt-3 text-center font-sans max-w-2xl">
              {primaryCaption && (
                <p className="text-xs sm:text-sm font-medium text-white leading-snug">
                  {primaryCaption}
                </p>
              )}
              {secondaryCaption && (
                <p className="text-[11px] sm:text-xs text-sky-200/90 mt-1 leading-snug">
                  {secondaryCaption}
                </p>
              )}
            </figcaption>
          )}
        </figure>

        <button
          type="button"
          onClick={() => onChangeIndex((activeIndex + 1) % total)}
          aria-label={t('அடுத்த படம்', 'Next photo')}
          className="absolute right-0 sm:right-2 z-20 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center bg-black/60 hover:bg-black/85 hover:scale-110 text-white border border-white/25 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
        >
          <ChevronRight className="w-6 h-6" aria-hidden="true" />
        </button>
      </div>

      <div
        ref={thumbContainerRef}
        className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pt-2 pb-1 shrink-0"
      >
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => onChangeIndex(idx)}
            aria-label={`${t('படம்', 'Photo')} ${idx + 1}`}
            className={`w-14 h-11 shrink-0 rounded-lg overflow-hidden border transition-all duration-200 hover:scale-105 cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
              idx === activeIndex
                ? 'border-[#5aa9e6] ring-2 ring-[#5aa9e6] opacity-100'
                : 'border-white/25 opacity-55 hover:opacity-90'
            }`}
          >
            <SafeImage
              src={photo.src}
              alt={pick(photo.alt)}
              optimizeWidth={200}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
