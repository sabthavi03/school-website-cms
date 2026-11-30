import { Award, BarChart3, CheckCircle2, TrendingUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import {
  GCE_AL_PASS_RATES,
  GCE_OL_PASS_RATES,
  SCHOOL_QUALITY_INDICATORS,
} from '../../data/academicsAndLife';
import { formatAnimatedStat, useScrollRevealProgress } from '../../hooks/useScrollRevealProgress';

function clampPercent(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.min(100, Math.max(0, Math.round(num * 10) / 10));
}

function getStaggeredProgress(linearProgress: number, idx: number, total: number): number {
  if (linearProgress >= 1) return 1;
  if (linearProgress <= 0) return 0;
  const maxDelay = total > 1 ? 0.3 : 0;
  const delay = total > 1 ? (idx / Math.max(1, total - 1)) * maxDelay : 0;
  const local = Math.max(0, Math.min(1, (linearProgress - delay) / (1 - maxDelay)));
  if (local >= 1) return 1;
  return 1 - Math.pow(1 - local, 3);
}

export function AcademicPerformanceBento() {
  const { pick, t } = useSitePreferences();
  const { settings, isLoadingContent } = useSchoolContent();

  const alRates = settings.alPassRates?.length ? settings.alPassRates : GCE_AL_PASS_RATES;
  const olRates = settings.olPassRates?.length ? settings.olPassRates : GCE_OL_PASS_RATES;
  const qualityList = settings.qualityIndicators?.length
    ? settings.qualityIndicators
    : SCHOOL_QUALITY_INDICATORS;

  const userSelectedQualityRef = useRef(false);
  const [selectedQualityIdx, setSelectedQualityIdx] = useState(
    Math.max(0, qualityList.length - 1)
  );

  useEffect(() => {
    setSelectedQualityIdx((prev) => {
      const lastIdx = Math.max(0, qualityList.length - 1);
      if (!userSelectedQualityRef.current || prev >= qualityList.length) {
        return lastIdx;
      }
      return prev;
    });
  }, [qualityList.length]);

  const alAnim = useScrollRevealProgress<HTMLElement>({
    duration: 1400,
    threshold: 0.15,
    ready: !isLoadingContent,
  });
  const olAnim = useScrollRevealProgress<HTMLElement>({
    duration: 1400,
    threshold: 0.15,
    ready: !isLoadingContent,
  });
  const qualityAnim = useScrollRevealProgress<HTMLElement>({
    duration: 1400,
    threshold: 0.15,
    ready: !isLoadingContent,
  });

  const latestAL = alRates[alRates.length - 1];
  const firstAL = alRates[0];
  const latestALRate = clampPercent(latestAL.passRate);
  const firstALRate = clampPercent(firstAL.passRate);
  const alGrowth = Number((latestALRate - firstALRate).toFixed(1));
  const alAvg = Number(
    (
      alRates.reduce((sum, item) => sum + clampPercent(item.passRate), 0) /
      alRates.length
    ).toFixed(1)
  );

  const latestOL = olRates[olRates.length - 1];
  const firstOL = olRates[0];
  const latestOLRate = clampPercent(latestOL.passRate);
  const firstOLRate = clampPercent(firstOL.passRate);
  const olGrowth = Number((latestOLRate - firstOLRate).toFixed(1));

  const latestQuality = qualityList[qualityList.length - 1];
  const firstQuality = qualityList[0];
  const latestQualityScore = clampPercent(latestQuality.overallScore);
  const firstQualityScore = clampPercent(firstQuality.overallScore);
  const qualityGrowth = Number((latestQualityScore - firstQualityScore).toFixed(1));
  const activeQuality = qualityList[selectedQualityIdx] ?? latestQuality;
  const activeQualityScore = clampPercent(activeQuality.overallScore);

  const alGrowthVal = formatAnimatedStat(Math.abs(alGrowth), alAnim.progress, alAnim.isDone);
  const olGrowthVal = formatAnimatedStat(Math.abs(olGrowth), olAnim.progress, olAnim.isDone);
  const qualityGrowthVal = formatAnimatedStat(
    Math.abs(qualityGrowth),
    qualityAnim.progress,
    qualityAnim.isDone
  );

  return (
    <section
      aria-label={pick(settings.bentoTitle)}
      className="py-10 border-y border-[#cfe3f6] dark:border-slate-800 space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="font-sans text-xs font-semibold uppercase tracking-widest text-[#1f6fc0] dark:text-sky-400 block">
            {pick(settings.bentoEyebrow)}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0b2a6f] dark:text-sky-100 mt-1">
            {pick(settings.bentoTitle)}
          </h2>
        </div>
        <p className="font-sans text-xs text-stone-600 dark:text-slate-400 max-w-md leading-relaxed">
          {pick(settings.bentoSubtitle)}
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Bento Cell 1 (7 cols): G.C.E. A/L Pass Percentages */}
        <article
          ref={alAnim.ref}
          className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-xs"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#1f6fc0] dark:text-sky-400">
                <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {t('க.பொ.த (உ/த)', 'G.C.E. (A/L)')} · {firstAL.year}–{latestAL.year}
                </span>
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0b2a6f] dark:text-sky-100 mt-1.5">
                {pick(settings.alCardTitle)}
              </h3>
            </div>

            <div className="text-left sm:text-right">
              <div className="font-serif text-3xl sm:text-4xl font-bold text-[#0b2a6f] dark:text-white tabular-nums leading-none">
                {formatAnimatedStat(latestALRate, alAnim.progress, alAnim.isDone)}%
              </div>
              <div className="mt-1 inline-flex items-center gap-1 font-sans text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {alGrowth >= 0 ? `+${alGrowthVal}%` : `-${alGrowthVal}%`}{' '}
                  {t(`(${firstAL.year} முதல்)`, `since ${firstAL.year}`)}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2">
            {/* Vertical Y-axis + Horizontal X-axis baseline graph container */}
            <div className="relative flex items-stretch gap-2">
              <div
                aria-hidden="true"
                className="hidden sm:flex flex-col justify-between items-end pr-2 pb-2 pt-7 text-[10px] font-sans font-semibold text-stone-400 dark:text-slate-500 tabular-nums select-none"
              >
                <span>100%</span>
                <span>50%</span>
                <span>0%</span>
              </div>

              <div className="flex-1 min-w-0">
                <div
                  className="relative grid gap-2.5 sm:gap-4 items-end border-l-2 border-b-2 border-[#0b2a6f]/25 dark:border-sky-400/35 pl-2.5 sm:pl-4 pb-2"
                  style={{ gridTemplateColumns: `repeat(${alRates.length}, minmax(0, 1fr))` }}
                >
                  {alRates.map((item, idx) => {
                    const isLatest = idx === alRates.length - 1;
                    const barProgress = alAnim.isDone
                      ? 1
                      : getStaggeredProgress(alAnim.rawProgress, idx, alRates.length);
                    const isBarDone = alAnim.isDone || barProgress >= 1;
                    const targetRate = clampPercent(item.passRate);
                    const animatedHeight = isBarDone ? targetRate : targetRate * barProgress;

                    return (
                      <div key={`${item.year}-${idx}`} className="flex flex-col items-center gap-2 group">
                        <span
                          className={`font-sans text-xs sm:text-sm font-bold tabular-nums ${
                            isLatest
                              ? 'text-[#1739a6] dark:text-sky-300'
                              : 'text-[#0b2a6f] dark:text-slate-200'
                          }`}
                        >
                          {formatAnimatedStat(targetRate, barProgress, isBarDone)}%
                        </span>
                        <div className="w-full h-32 sm:h-36 rounded-t-xl rounded-b-sm bg-[#eef6fd]/90 dark:bg-slate-800/80 border border-b-0 border-[#cfe3f6] dark:border-slate-700/80 px-1.5 pt-0 pb-0 flex items-end overflow-hidden">
                          <div
                            style={{ height: `${animatedHeight}%` }}
                            className={`w-full rounded-t-lg transition-colors duration-200 origin-bottom ${
                              isLatest
                                ? 'bg-[#1739a6] dark:bg-sky-400'
                                : 'bg-[#5aa9e6] dark:bg-sky-600/80 group-hover:bg-[#1f6fc0] dark:group-hover:bg-sky-500'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div
                  className="grid gap-2.5 sm:gap-4 pl-2.5 sm:pl-4 pt-2"
                  style={{ gridTemplateColumns: `repeat(${alRates.length}, minmax(0, 1fr))` }}
                >
                  {alRates.map((item, idx) => (
                    <span
                      key={`al-yr-${item.year}-${idx}`}
                      className="text-center font-sans text-xs font-semibold text-stone-600 dark:text-slate-300 tabular-nums"
                    >
                      {item.year}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#e1eefa] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 font-sans text-xs text-stone-600 dark:text-slate-400">
            <span>{pick(latestAL.highlight)}</span>
            <span className="font-semibold text-[#0b2a6f] dark:text-sky-300 tabular-nums">
              {t(`${alRates.length} ஆண்டு சராசரி`, `${alRates.length}-Year Avg`)}:{' '}
              {formatAnimatedStat(alAvg, alAnim.progress, alAnim.isDone)}%
            </span>
          </div>
        </article>

        {/* Bento Cell 2 (5 cols): G.C.E. O/L Qualified for A/L Entry */}
        <article
          ref={olAnim.ref}
          className="lg:col-span-5 rounded-2xl bg-[#0b2a6f] dark:bg-slate-900 border border-[#1739a6] dark:border-slate-800 text-white p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-md"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-sky-200 dark:text-sky-300 block">
                {t('க.பொ.த (சா/த)', 'G.C.E. (O/L)')} · {firstOL.year}–{latestOL.year}
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-white mt-1.5 leading-snug">
                {pick(settings.olCardTitle)}
              </h3>
            </div>
            <div className="text-right shrink-0">
              <div className="font-serif text-3xl sm:text-4xl font-bold text-white tabular-nums leading-none">
                {formatAnimatedStat(latestOLRate, olAnim.progress, olAnim.isDone)}%
              </div>
              <span className="mt-1 inline-flex items-center gap-1 font-sans text-xs font-semibold text-emerald-300 tabular-nums">
                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                {olGrowth >= 0 ? `+${olGrowthVal}%` : `-${olGrowthVal}%`}
              </span>
            </div>
          </div>

          <div className="border-l-2 border-[#5aa9e6]/50 pl-3 space-y-3">
            {olRates.map((item, idx) => {
              const isLatest = idx === olRates.length - 1;
              const barProgress = olAnim.isDone
                ? 1
                : getStaggeredProgress(olAnim.rawProgress, idx, olRates.length);
              const isBarDone = olAnim.isDone || barProgress >= 1;
              const targetRate = clampPercent(item.passRate);
              const animatedWidth = isBarDone ? targetRate : targetRate * barProgress;

              return (
                <div key={`${item.year}-${idx}`} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 font-sans text-xs">
                    <span className="font-bold text-white tabular-nums shrink-0">
                      {item.year}
                    </span>
                    <span
                      className={`font-bold tabular-nums shrink-0 ${
                        isLatest ? 'text-[#9bd0fa]' : 'text-white'
                      }`}
                    >
                      {formatAnimatedStat(targetRate, barProgress, isBarDone)}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-r-full rounded-l-none bg-white/15 overflow-hidden">
                    <div
                      style={{ width: `${animatedWidth}%` }}
                      className={`h-full rounded-r-full transition-colors duration-200 ${
                        isLatest ? 'bg-[#5aa9e6]' : 'bg-white/85'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <p className="font-sans text-[11px] text-sky-200/85 pt-2 border-t border-white/15">
            {pick(settings.olCardNote)}
          </p>
        </article>

        {/* Bento Cell 3 (12 cols): Overall School Quality Indicators (3 Years Only) */}
        <article
          ref={qualityAnim.ref}
          className="lg:col-span-12 rounded-2xl bg-[#f4f9fe] dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-6 sm:p-7"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <div className="flex items-center gap-2 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#1f6fc0] dark:text-sky-400">
                  <Award className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {t('பாடசாலை பண்புத்தரச் சுட்டி', 'School Quality Indicators')} ·{' '}
                    {firstQuality.year}–{latestQuality.year}
                  </span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0b2a6f] dark:text-sky-100 mt-1.5">
                  {pick(settings.qualityCardTitle)}
                </h3>
              </div>

              <div className="rounded-xl bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-800 p-4 sm:p-5 flex items-center justify-between gap-4 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2
                    className="w-6 h-6 text-[#1739a6] dark:text-sky-400 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="block font-serif text-base font-bold text-[#0b2a6f] dark:text-sky-100 truncate">
                      {pick(activeQuality.band)}
                    </span>
                    <span className="block font-sans text-xs text-stone-600 dark:text-slate-400 mt-0.5 tabular-nums">
                      {activeQuality.year} · {t('மொத்த பண்புத்தர மதிப்பீடு', 'Overall Composite Quality Index')}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-serif text-3xl font-bold text-[#1739a6] dark:text-sky-300 tabular-nums">
                    {formatAnimatedStat(
                      activeQualityScore,
                      qualityAnim.progress,
                      qualityAnim.isDone
                    )}
                    %
                  </span>
                  {qualityGrowth !== 0 && (
                    <span className="block font-sans text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {qualityGrowth >= 0 ? `+${qualityGrowthVal}%` : `-${qualityGrowthVal}%`}{' '}
                      {t(`(${firstQuality.year} முதல்)`, `since ${firstQuality.year}`)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div
              className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4"
              role="tablist"
              aria-label={t('ஆண்டு தேர்வு', 'Select quality year')}
            >
              {qualityList.map((entry, idx) => {
                const isSelected = idx === selectedQualityIdx;
                const barProgress = qualityAnim.isDone
                  ? 1
                  : getStaggeredProgress(qualityAnim.rawProgress, idx, qualityList.length);
                const isBarDone = qualityAnim.isDone || barProgress >= 1;
                const targetScore = clampPercent(entry.overallScore);
                const animatedWidth = isBarDone ? targetScore : targetScore * barProgress;

                return (
                  <button
                    key={`${entry.year}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      userSelectedQualityRef.current = true;
                      setSelectedQualityIdx(idx);
                    }}
                    className={`rounded-2xl p-5 text-left border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1739a6] dark:focus-visible:outline-sky-400 ${
                      isSelected
                        ? 'bg-[#0b2a6f] dark:bg-sky-500 border-[#0b2a6f] dark:border-sky-400 text-white dark:text-slate-950 shadow-md -translate-y-0.5'
                        : 'bg-white dark:bg-slate-950 border-[#cfe3f6] dark:border-slate-800 text-[#0b2a6f] dark:text-slate-200 hover:border-[#5aa9e6] dark:hover:border-sky-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-sans text-xs font-bold tabular-nums ${
                          isSelected ? 'text-sky-200 dark:text-slate-900' : 'text-[#1f6fc0] dark:text-sky-400'
                        }`}
                      >
                        {entry.year}
                      </span>
                      <Award
                        className={`w-4 h-4 ${
                          isSelected ? 'text-sky-200 dark:text-slate-900' : 'text-[#1f6fc0] dark:text-sky-400'
                        }`}
                        aria-hidden="true"
                      />
                    </div>

                    <div>
                      <span className="block font-serif text-3xl sm:text-4xl font-bold tabular-nums leading-none">
                        {formatAnimatedStat(targetScore, barProgress, isBarDone)}%
                      </span>
                      <span
                        className={`mt-2 block font-sans text-xs font-semibold leading-snug ${
                          isSelected ? 'text-blue-100 dark:text-slate-900' : 'text-stone-600 dark:text-slate-400'
                        }`}
                      >
                        {pick(entry.band)}
                      </span>
                    </div>

                    <div
                      className={`h-2.5 border-l-2 overflow-hidden rounded-r-full ${
                        isSelected
                          ? 'border-white/55 bg-white/20 dark:border-slate-950/40 dark:bg-slate-950/20'
                          : 'border-[#0b2a6f]/35 dark:border-sky-400/40 bg-[#e8f2fc] dark:bg-slate-800'
                      }`}
                    >
                      <div
                        style={{ width: `${animatedWidth}%` }}
                        className={`h-full rounded-r-full transition-colors duration-200 ${
                          isSelected ? 'bg-[#5aa9e6] dark:bg-slate-950' : 'bg-[#1739a6] dark:bg-sky-400'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
