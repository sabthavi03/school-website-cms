import { Award, GraduationCap, Landmark, Users } from 'lucide-react';
import { useMemo } from 'react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { DEFAULT_IMPACT_CARDS, SCHOOL_QUALITY_INDICATORS } from '../../data/academicsAndLife';
import { formatAnimatedStat, useScrollRevealProgress } from '../../hooks/useScrollRevealProgress';
import { SectionHeading } from '../common/SectionHeading';

const CARD_ICONS_BY_ID: Record<string, typeof Users> = {
  teachers: Users,
  students: GraduationCap,
  legacy: Landmark,
  quality: Award,
};

const FALLBACK_ICONS = [Users, GraduationCap, Landmark, Award];

interface CardPalette {
  article: string;
  label: string;
  iconBox: string;
  number: string;
  suffix: string;
  divider: string;
  detail: string;
}

const MULTICOLOR_PALETTES: CardPalette[] = [
  // 1. Dark Navy Blue
  {
    article:
      'bg-[#0b2a6f] dark:bg-[#0b2a6f] border border-[#1739a6] dark:border-slate-700 text-white hover:border-[#5aa9e6] dark:hover:border-sky-400',
    label: 'text-sky-200 dark:text-sky-300',
    iconBox:
      'bg-white/10 border-[#5aa9e6]/40 text-sky-200 group-hover:bg-white group-hover:text-[#0b2a6f]',
    number: 'text-white',
    suffix: 'text-sky-200',
    divider: 'border-white/15',
    detail: 'text-sky-100/85',
  },
  // 2. Light Sky Blue
  {
    article:
      'bg-[#dff0fe] dark:bg-sky-950/75 border border-[#b7d5f2] dark:border-sky-900/70 text-[#0b2a6f] dark:text-sky-100 hover:border-[#5aa9e6] dark:hover:border-sky-400',
    label: 'text-[#1739a6] dark:text-sky-300',
    iconBox:
      'bg-white/95 dark:bg-slate-900 border-[#b7d5f2] dark:border-sky-800 text-[#1739a6] dark:text-sky-300 group-hover:bg-[#0b2a6f] group-hover:text-white dark:group-hover:bg-sky-400 dark:group-hover:text-slate-950',
    number: 'text-[#0b2a6f] dark:text-white',
    suffix: 'text-[#1f6fc0] dark:text-sky-300',
    divider: 'border-[#b7d5f2] dark:border-sky-900',
    detail: 'text-[#1b3a70] dark:text-sky-200/90',
  },
  // 3. Crisp White
  {
    article:
      'bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 text-[#0b2a6f] dark:text-white hover:border-[#5aa9e6] dark:hover:border-sky-400',
    label: 'text-[#1f6fc0] dark:text-sky-400',
    iconBox:
      'bg-[#eef6fd] dark:bg-slate-800 border-[#cfe3f6] dark:border-slate-700 text-[#1739a6] dark:text-sky-300 group-hover:bg-[#1739a6] group-hover:text-white dark:group-hover:bg-sky-400 dark:group-hover:text-slate-950',
    number: 'text-[#0b2a6f] dark:text-white',
    suffix: 'text-[#1f6fc0] dark:text-sky-400',
    divider: 'border-[#e1eefa] dark:border-slate-800',
    detail: 'text-stone-600 dark:text-slate-400',
  },
  // 4. Deep Royal Blue
  {
    article:
      'bg-[#1739a6] dark:bg-[#102d73] border border-[#1f6fc0]/60 dark:border-slate-700 text-white hover:border-[#5aa9e6] dark:hover:border-sky-400',
    label: 'text-sky-200 dark:text-sky-300',
    iconBox:
      'bg-white/12 border-white/25 text-sky-100 group-hover:bg-white group-hover:text-[#1739a6]',
    number: 'text-white',
    suffix: 'text-sky-200',
    divider: 'border-white/15',
    detail: 'text-sky-100/85',
  },
];

export function ImpactCountersSection() {
  const { pick, t } = useSitePreferences();
  const { settings, teachingStaff } = useSchoolContent();
  const { ref: sectionRef, progress, isDone } = useScrollRevealProgress<HTMLElement>({
    duration: 1250,
    threshold: 0.15,
  });

  const cards = useMemo(() => {
    const foundedYear = parseInt(settings.establishedYear, 10) || 1878;
    const yearsOfLegacy = Math.max(1, new Date().getFullYear() - foundedYear);
    const teacherCount = teachingStaff.length || 49;
    const indicators = settings.qualityIndicators?.length
      ? settings.qualityIndicators
      : SCHOOL_QUALITY_INDICATORS;
    const latestQuality = indicators[indicators.length - 1]?.overallScore ?? 73;

    const sourceCards = settings.impactCards?.length
      ? settings.impactCards
      : DEFAULT_IMPACT_CARDS;

    return sourceCards.map((card, idx) => {
      let target = Number.isFinite(card.value) ? card.value : 0;
      if (card.autoSource === 'teachers') target = teacherCount;
      else if (card.autoSource === 'legacy') target = yearsOfLegacy;
      else if (card.autoSource === 'quality') target = latestQuality;

      const clamped = Math.max(0, Math.round(target * 10) / 10);
      const icon = CARD_ICONS_BY_ID[card.id] || FALLBACK_ICONS[idx % FALLBACK_ICONS.length];
      return {
        ...card,
        target: clamped,
        icon,
      };
    });
  }, [settings.establishedYear, settings.impactCards, settings.qualityIndicators, teachingStaff.length]);

  return (
    <section
      ref={sectionRef}
      aria-label={t('கல்லூரி வளர்ச்சிப் புள்ளிவிவரங்கள்', 'College Key Statistics')}
      className="py-14 sm:py-20 bg-white dark:bg-slate-950"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading
          eyebrow={pick(settings.impactEyebrow)}
          title={pick(settings.impactTitle)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map((card, idx) => {
            const Icon = card.icon;
            const palette = MULTICOLOR_PALETTES[idx % MULTICOLOR_PALETTES.length];
            const formattedVal = formatAnimatedStat(card.target, progress, isDone);

            return (
              <article
                key={card.id || idx}
                className={`group relative rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${palette.article}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`font-sans text-[11px] font-bold uppercase tracking-[0.14em] ${palette.label}`}
                  >
                    {pick(card.label)}
                  </span>
                  <span
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors shrink-0 ${palette.iconBox}`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>

                <p
                  className={`mt-4 font-serif text-4xl sm:text-[42px] font-bold tracking-tight tabular-nums leading-none ${palette.number}`}
                >
                  {formattedVal}
                  {card.suffix && <span className={palette.suffix}>{card.suffix}</span>}
                </p>

                <p
                  className={`mt-3 pt-3 border-t font-sans text-xs leading-relaxed ${palette.divider} ${palette.detail}`}
                >
                  {pick(card.detail)}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
