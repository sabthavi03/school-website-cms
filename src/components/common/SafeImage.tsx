import { ImageOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { resolveCampusImageSrc } from '../../utils/campusAssets';
import { optimizeCloudinaryUrl } from '../../utils/cloudinary';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fallbackLabel?: string;
  optimizeWidth?: number;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
  decoding = 'async',
  fallbackLabel,
  optimizeWidth,
}: SafeImageProps) {
  const campusResolved = resolveCampusImageSrc(src);
  const resolvedSrc = optimizeCloudinaryUrl(campusResolved, {
    width: optimizeWidth,
  });
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setHasError(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [resolvedSrc]);

  if (hasError || !resolvedSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full min-h-[120px] bg-[#eaf4fd] dark:bg-slate-800 text-[#1f6fc0] dark:text-sky-400 flex flex-col items-center justify-center p-4 text-center gap-2"
      >
        <ImageOff className="w-7 h-7 opacity-80" aria-hidden="true" />
        <span className="font-sans text-xs font-medium text-[#0b2a6f] dark:text-slate-200 line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  const fillsContainer = /\bh-full\b/.test(className);

  return (
    <span
      className={
        fillsContainer
          ? 'relative block w-full h-full overflow-hidden'
          : `relative flex items-center justify-center w-full ${!isLoaded ? 'overflow-hidden min-h-[160px]' : ''}`
      }
    >
      {!isLoaded && (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#e5f1fc] via-[#f6fafe] to-[#e5f1fc] dark:from-slate-800 dark:via-slate-700/70 dark:to-slate-800 animate-pulse"
        />
      )}
      <img
        ref={imgRef}
        src={resolvedSrc}
        alt={alt}
        loading={loading}
        decoding={decoding}
        referrerPolicy="no-referrer"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`${className} transition-[opacity,filter] duration-500 ease-out motion-reduce:transition-none ${
          isLoaded ? 'opacity-100 blur-0' : 'opacity-0 blur-[4px]'
        }`}
      />
    </span>
  );
}
