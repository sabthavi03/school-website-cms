import { ArrowLeft } from 'lucide-react';
import { ReactNode } from 'react';

interface PageBannerProps {
  eyebrow?: string;
  title: string;
  backLabel?: string;
  onBack?: () => void;
  meta?: ReactNode;
}

export function PageBanner({
  eyebrow,
  title,
  backLabel,
  onBack,
  meta,
}: PageBannerProps) {
  return (
    <div className="pb-4 mb-8 academic-border-b">
      {backLabel && onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 hover:text-[#0b2a6f] dark:hover:text-sky-200 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400 mb-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{backLabel}</span>
        </button>
      ) : (
        eyebrow && (
          <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 block">
            {eyebrow}
          </span>
        )
      )}
      <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0b2a6f] dark:text-sky-100 mt-1">
        {title}
      </h1>
      {meta && <div className="mt-2">{meta}</div>}
    </div>
  );
}
