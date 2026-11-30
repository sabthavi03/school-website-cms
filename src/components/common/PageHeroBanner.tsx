import { SafeImage } from './SafeImage';

interface PageHeroBannerProps {
  title: string;
  description: string;
  imageSrc: string;
  imageAlt?: string;
  compact?: boolean;
}

export function PageHeroBanner({
  title,
  description,
  imageSrc,
  imageAlt,
  compact = false,
}: PageHeroBannerProps) {
  return (
    <section
      aria-label={title}
      className={`relative overflow-hidden bg-[#061844] text-white border-b border-[#1739a6]/40 dark:border-slate-800 flex items-end ${
        compact
          ? 'min-h-[240px] sm:min-h-[270px]'
          : 'min-h-[340px] sm:min-h-[390px] lg:min-h-[430px]'
      }`}
    >
      <div className="absolute inset-0">
        <SafeImage
          src={imageSrc}
          alt={imageAlt || title}
          loading="eager"
          decoding="sync"
          className="w-full h-full object-cover object-center"
        />
        {/* Subtle top-down linear gradient scrim for transparent navbar overlay contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(3,14,44,0.80)_0%,rgba(5,20,56,0.40)_36%,rgba(8,31,84,0.10)_64%,rgba(6,24,68,0)_88%)]"
        />
        {/* Subtle bottom-up gradient scrim supporting page hero heading & subtitle */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(0deg,rgba(4,17,51,0.78)_0%,rgba(5,20,56,0.34)_45%,rgba(6,24,68,0)_85%)]"
        />
      </div>

      <div
        className={`relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 ${
          compact
            ? 'pt-32 sm:pt-36 pb-6 sm:pb-8'
            : 'pt-36 sm:pt-40 pb-8 sm:pb-12'
        }`}
      >
        <div className="max-w-2xl space-y-2.5">
          <div className="w-14 h-0.5 bg-[#5aa9e6]" aria-hidden="true" />
          <h1 className="heading-font text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.15] text-white text-balance drop-shadow-[0_2px_10px_rgba(2,10,30,0.85)]">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-slate-100 leading-relaxed drop-shadow-[0_1px_6px_rgba(2,10,30,0.9)]">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
