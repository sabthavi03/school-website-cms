import { ArrowRight } from 'lucide-react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  actionLabel?: string;
  onActionClick?: () => void;
}

export function SectionHeading({
  eyebrow,
  title,
  actionLabel,
  onActionClick,
}: SectionHeadingProps) {
  return (
    <div className="pb-4 mb-8 academic-border-b flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <span className="inline-flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400">
            <span className="w-6 h-0.5 bg-[#5aa9e6] dark:bg-sky-400" aria-hidden="true" />
            <span>{eyebrow}</span>
          </span>
        )}
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0b2a6f] dark:text-sky-100 mt-1">
          {title}
        </h2>
      </div>
      {actionLabel && onActionClick && (
        <button
          type="button"
          onClick={onActionClick}
          className="group inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-[#cfe3f6] dark:border-slate-700 bg-[#f4f9fe] dark:bg-slate-900 hover:border-[#5aa9e6] dark:hover:border-sky-400 hover:bg-[#eaf4fd] dark:hover:bg-slate-800/80 font-sans text-xs font-semibold text-[#1f6fc0] dark:text-sky-400 hover:text-[#0b2a6f] dark:hover:text-sky-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400 whitespace-nowrap shrink-0 cursor-pointer transition-all duration-200"
        >
          <span>{actionLabel}</span>
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </button>
      )}
    </div>
  );
}
