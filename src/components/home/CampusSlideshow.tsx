import { ChevronLeft, ChevronRight } from 'lucide-react';
import { KeyboardEvent, TouchEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { SafeImage } from '../common/SafeImage';

export function CampusSlideshow() {
  const { pick, t } = useSitePreferences();
  const { slides } = useSchoolContent();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const total = slides.length;
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;

  const goTo = useCallback(
    (index: number) => {
      if (total <= 0) return;
      setActiveIndex(((index % total) + total) % total);
    },
    [total]
  );

  useEffect(() => {
    if (total > 0 && activeIndex >= total) {
      setActiveIndex(0);
    }
  }, [activeIndex, total]);

  useEffect(() => {
    if (total < 2 || isHoverPaused) return;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setActiveIndex((prev) => (prev + 1) % total);
      }
    }, 5000);

    return () => window.clearInterval(timer);
  }, [isHoverPaused, total]);

  if (total === 0) {
    return null;
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (total < 2) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(safeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(safeIndex + 1);
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (total < 2) return;
    touchStartX.current = e.touches[0].clientX;
    setIsHoverPaused(true);
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (total < 2) return;
    if (touchStartX.current !== null) {
      const dx = e.changedTouches[0].clientX - touchStartX.current;
      if (Math.abs(dx) > 40) {
        goTo(safeIndex + (dx < 0 ? 1 : -1));
      }
      touchStartX.current = null;
    }
    setIsHoverPaused(false);
  };

  const prevIndex = (safeIndex - 1 + total) % total;
  const nextIndex = (safeIndex + 1) % total;
  const prevSlide = slides[prevIndex];
  const nextSlide = slides[nextIndex];

  return (
    <section
      aria-label={t('வளாகப் புகைப்படக் காட்சி', 'Campus Slideshow')}
      className="py-14 sm:py-20 bg-white dark:bg-slate-950"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={t('கல்லூரிப் புகைப்படங்கள்', 'Campus Showcase')}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onMouseEnter={() => setIsHoverPaused(true)}
          onMouseLeave={() => setIsHoverPaused(false)}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400"
        >
          <div className="flex items-center gap-2 sm:gap-4 lg:gap-5">
            {total >= 2 && (
              <button
                type="button"
                onClick={() => goTo(prevIndex)}
                aria-label={t('முந்தைய படம்', 'Previous slide')}
                className="group relative w-[14%] sm:w-[17%] md:w-[19%] shrink-0 h-[190px] sm:h-[290px] md:h-[340px] lg:h-[390px] rounded-xl overflow-hidden border border-[#cfe3f6] dark:border-slate-800 bg-[#061844] cursor-pointer transition-all duration-300 opacity-75 hover:opacity-100 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400"
              >
                <SafeImage
                  src={prevSlide.src}
                  alt={pick(prevSlide.alt)}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#051438]/30 group-hover:bg-[#051438]/10 transition-colors duration-300"
                />
                <span
                  aria-hidden="true"
                  className="hidden sm:flex absolute inset-y-0 left-0 right-0 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
                  <span className="w-10 h-10 rounded-full flex items-center justify-center bg-[#0b2a6f]/85 text-white border border-white/25 shadow-md transition-transform duration-200 group-hover:scale-110">
                    <ChevronLeft className="w-5 h-5" />
                  </span>
                </span>
              </button>
            )}

            {/* Enlarged Current Slide */}
            <div className="group relative flex-1 min-w-0 h-[250px] sm:h-[380px] md:h-[440px] lg:h-[500px] rounded-2xl overflow-hidden border border-[#cfe3f6] dark:border-slate-800 bg-[#061844] shadow-xl">
              {slides.map((slide, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <figure
                    key={slide.id}
                    className={`absolute inset-0 m-0 transition-all duration-700 ease-out ${
                      isActive
                        ? 'opacity-100 scale-100 z-10'
                        : 'opacity-0 scale-[1.03] z-0 pointer-events-none'
                    }`}
                    aria-roledescription="slide"
                    aria-label={`${idx + 1} / ${total}`}
                    aria-hidden={!isActive}
                  >
                    <SafeImage
                      src={slide.src}
                      alt={pick(slide.alt)}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      className={`w-full h-full object-cover transition-transform duration-[5000ms] ease-linear ${
                        isActive ? 'scale-[1.03]' : 'scale-100'
                      }`}
                    />
                  </figure>
                );
              })}

              {total >= 2 && (
                <>
                  <button
                    type="button"
                    onClick={() => goTo(prevIndex)}
                    aria-label={t('முந்தைய படம்', 'Previous slide')}
                    className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-[#0b2a6f]/75 hover:bg-[#0b2a6f] hover:scale-110 text-white border border-white/25 shadow-md transition-all duration-200 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => goTo(nextIndex)}
                    aria-label={t('அடுத்த படம்', 'Next slide')}
                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-[#0b2a6f]/75 hover:bg-[#0b2a6f] hover:scale-110 text-white border border-white/25 shadow-md transition-all duration-200 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {total >= 2 && (
              <button
                type="button"
                onClick={() => goTo(nextIndex)}
                aria-label={t('அடுத்த படம்', 'Next slide')}
                className="group relative w-[14%] sm:w-[17%] md:w-[19%] shrink-0 h-[190px] sm:h-[290px] md:h-[340px] lg:h-[390px] rounded-xl overflow-hidden border border-[#cfe3f6] dark:border-slate-800 bg-[#061844] cursor-pointer transition-all duration-300 opacity-75 hover:opacity-100 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400"
              >
                <SafeImage
                  src={nextSlide.src}
                  alt={pick(nextSlide.alt)}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#051438]/30 group-hover:bg-[#051438]/10 transition-colors duration-300"
                />
                <span
                  aria-hidden="true"
                  className="hidden sm:flex absolute inset-y-0 left-0 right-0 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
                  <span className="w-10 h-10 rounded-full flex items-center justify-center bg-[#0b2a6f]/85 text-white border border-white/25 shadow-md transition-transform duration-200 group-hover:scale-110">
                    <ChevronRight className="w-5 h-5" />
                  </span>
                </span>
              </button>
            )}
          </div>

          {total >= 2 && (
            <div
              className="mt-4 flex items-center justify-center gap-2"
              role="tablist"
              aria-label={t('புகைப்படத் தேர்வு', 'Slide indicators')}
            >
              {slides.map((slide, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${idx + 1} / ${total}`}
                    onClick={() => goTo(idx)}
                    className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400 ${
                      isActive
                        ? 'w-12 sm:w-14 bg-[#cfe3f6] dark:bg-slate-700'
                        : 'w-5 sm:w-6 bg-[#e1eefa] dark:bg-slate-800 hover:bg-[#5aa9e6]/60 dark:hover:bg-slate-600'
                    }`}
                  >
                    {isActive && (
                      <span
                        key={`bar-${safeIndex}`}
                        aria-hidden="true"
                        className={`block h-full bg-[#1739a6] dark:bg-sky-400 ${
                          isHoverPaused ? 'w-full' : 'animate-slide-progress'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
