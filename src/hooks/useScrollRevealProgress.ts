import { useEffect, useRef, useState } from 'react';

interface ScrollProgressOptions {
  duration?: number;
  threshold?: number;
  ready?: boolean;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function useScrollRevealProgress<T extends HTMLElement = HTMLElement>({
  duration = 1250,
  threshold = 0.15,
  ready = true,
}: ScrollProgressOptions = {}) {
  const ref = useRef<T | null>(null);
  const startedRef = useRef(false);
  const doneRef = useRef(false);
  const [hasEntered, setHasEntered] = useState(false);
  const [rawProgress, setRawProgress] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (!ready || hasEntered) return;
    const el = ref.current;
    if (!el) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      doneRef.current = true;
      setHasEntered(true);
      setRawProgress(1);
      setProgress(1);
      setIsDone(true);
      return;
    }

    const triggerIfVisible = () => {
      const rect = el.getBoundingClientRect();
      const viewH = window.innerHeight || document.documentElement.clientHeight;
      if (rect.top <= viewH * 0.95) {
        setHasEntered(true);
        return true;
      }
      return false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);

    const onScrollFallback = () => {
      if (triggerIfVisible()) {
        observer.disconnect();
        window.removeEventListener('scroll', onScrollFallback);
      }
    };

    if (!triggerIfVisible()) {
      window.addEventListener('scroll', onScrollFallback, { passive: true });
    } else {
      observer.disconnect();
    }

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollFallback);
    };
  }, [ready, hasEntered, threshold]);

  useEffect(() => {
    if (!ready || !hasEntered || startedRef.current) return;
    startedRef.current = true;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      doneRef.current = true;
      setRawProgress(1);
      setProgress(1);
      setIsDone(true);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const tNorm = Math.min(1, Math.max(0, elapsed / duration));
      if (tNorm < 1) {
        setRawProgress(tNorm);
        setProgress(easeOutCubic(tNorm));
        rafId = window.requestAnimationFrame(step);
      } else {
        doneRef.current = true;
        setRawProgress(1);
        setProgress(1);
        setIsDone(true);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (!doneRef.current) {
        startedRef.current = false;
      }
    };
  }, [ready, hasEntered, duration]);

  return { ref, progress, rawProgress, hasEntered, isDone };
}

export function formatAnimatedStat(target: number, progress: number, isDone: boolean): string {
  const numericTarget = Number.isFinite(Number(target)) ? Number(target) : 0;
  const clampedProgress = Math.min(1, Math.max(0, Number(progress) || 0));
  const hasDecimal = Math.abs(numericTarget % 1) > 0.001;
  const value = isDone || clampedProgress >= 1 ? numericTarget : numericTarget * clampedProgress;
  if (hasDecimal) {
    return (Math.round(value * 10) / 10).toFixed(1);
  }
  return Math.round(value).toLocaleString('en-US');
}
