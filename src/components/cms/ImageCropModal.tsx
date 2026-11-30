import { Check, Crop, Loader2, RotateCw, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { getRawCloudinaryUrl } from '../../utils/cloudinary';

type AspectPresetKey = 'free' | '16:9' | '4:3' | '3:2' | '1:1';

interface AspectOption {
  key: AspectPresetKey;
  labelTa: string;
  labelEn: string;
  ratio: number | null;
}

const ASPECT_OPTIONS: AspectOption[] = [
  { key: '16:9', labelTa: '16:9 (முகப்பு / பேனர்)', labelEn: '16:9 (Banner)', ratio: 16 / 9 },
  { key: '3:2', labelTa: '3:2 (புகைப்படம்)', labelEn: '3:2 (Landscape)', ratio: 3 / 2 },
  { key: '4:3', labelTa: '4:3 (அல்பம் / அட்டை)', labelEn: '4:3 (Card)', ratio: 4 / 3 },
  { key: '1:1', labelTa: '1:1 (சதுரம் / இலச்சினை)', labelEn: '1:1 (Square)', ratio: 1 },
  { key: 'free', labelTa: 'அசல் விகிதம்', labelEn: 'Original Ratio', ratio: null },
];

const WIDTH_PRESETS = [640, 960, 1280, 1920] as const;

function inferDefaultAspect(previewAspect?: string): AspectPresetKey {
  if (!previewAspect) return '16:9';
  if (previewAspect.includes('square')) return '1:1';
  if (previewAspect.includes('4/3')) return '4:3';
  if (previewAspect.includes('3/2')) return '3:2';
  if (previewAspect.includes('16/9')) return '16:9';
  return 'free';
}

interface ImageCropModalProps {
  isOpen: boolean;
  sourceUrl: string;
  defaultPreviewAspect?: string;
  maxWidth?: number;
  maxBytes?: number;
  uploadMode?: 'cloudinary' | 'dataUrl';
  onCancel: () => void;
  onApply: (dataUrl: string) => void;
}

export function ImageCropModal({
  isOpen,
  sourceUrl,
  defaultPreviewAspect,
  maxWidth = 1600,
  maxBytes = 160000,
  uploadMode = 'cloudinary',
  onCancel,
  onApply,
}: ImageCropModalProps) {
  const { t } = useSitePreferences();
  const [workingSrc, setWorkingSrc] = useState<string>('');
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [loadingImage, setLoadingImage] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  const [aspectKey, setAspectKey] = useState<AspectPresetKey>(() =>
    inferDefaultAspect(defaultPreviewAspect)
  );
  const [targetMaxWidth, setTargetMaxWidth] = useState<number>(() => {
    if (maxWidth <= 680) return 640;
    if (maxWidth <= 1000) return 960;
    if (maxWidth >= 1600) return 1920;
    return 1280;
  });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragState = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  useEffect(() => {
    if (!isOpen || !sourceUrl) return;
    setLoadingImage(true);
    setLoadError(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setAspectKey(inferDefaultAspect(defaultPreviewAspect));
    setWorkingSrc(getRawCloudinaryUrl(sourceUrl));
  }, [isOpen, sourceUrl, defaultPreviewAspect]);

  // Compute responsive crop frame pixel dimensions inside max 460 x 320 stage
  const cropBox = useMemo(() => {
    const selectedOption = ASPECT_OPTIONS.find((opt) => opt.key === aspectKey);
    const naturalRatio =
      naturalSize.w > 0 && naturalSize.h > 0 ? naturalSize.w / naturalSize.h : 16 / 9;
    const ratio = selectedOption?.ratio ?? naturalRatio;
    const maxStageW = 460;
    const maxStageH = 310;

    if (maxStageW / maxStageH > ratio) {
      const h = maxStageH;
      const w = Math.round(h * ratio);
      return { w, h, ratio };
    }
    const w = maxStageW;
    const h = Math.round(w / ratio);
    return { w, h, ratio };
  }, [aspectKey, naturalSize.h, naturalSize.w]);

  const baseScale = useMemo(() => {
    if (naturalSize.w <= 0 || naturalSize.h <= 0) return 1;
    return Math.max(cropBox.w / naturalSize.w, cropBox.h / naturalSize.h);
  }, [cropBox.h, cropBox.w, naturalSize.h, naturalSize.w]);

  const totalScale = baseScale * zoom;
  const dispW = naturalSize.w * totalScale;
  const dispH = naturalSize.h * totalScale;

  const clampPan = useCallback(
    (nextX: number, nextY: number, currentZoom: number) => {
      if (naturalSize.w <= 0 || naturalSize.h <= 0) return { x: 0, y: 0 };
      const curDispW = naturalSize.w * baseScale * currentZoom;
      const curDispH = naturalSize.h * baseScale * currentZoom;
      const maxX = Math.max(0, (curDispW - cropBox.w) / 2);
      const maxY = Math.max(0, (curDispH - cropBox.h) / 2);
      return {
        x: Math.max(-maxX, Math.min(maxX, nextX)),
        y: Math.max(-maxY, Math.min(maxY, nextY)),
      };
    },
    [baseScale, cropBox.h, cropBox.w, naturalSize.h, naturalSize.w]
  );

  useEffect(() => {
    setPan((prev) => clampPan(prev.x, prev.y, zoom));
  }, [zoom, aspectKey, clampPan]);

  const handleZoomChange = (nextZoom: number) => {
    const clampedZoom = Math.max(1, Math.min(3, Number(nextZoom.toFixed(2))));
    setZoom(clampedZoom);
    setPan((prev) => clampPan(prev.x, prev.y, clampedZoom));
  };

  const handleRotate90 = () => {
    const img = imgRef.current;
    if (!img || naturalSize.w <= 0 || naturalSize.h <= 0) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = naturalSize.h;
      canvas.height = naturalSize.w;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -naturalSize.w / 2, -naturalSize.h / 2);
      const rotatedUrl = canvas.toDataURL('image/png');
      setLoadingImage(true);
      setWorkingSrc(rotatedUrl);
      setZoom(1);
      setPan({ x: 0, y: 0 });
    } catch {
      setLoadError(
        t(
          'வெளி இணையப் படத்தைச் சுழற்றவோ செதுக்கவோ பாதுகாப்புத் தடை உள்ளது. படத்தைப் பதிவிறக்கிப் பதிவேற்றவும்.',
          'This external image URL blocks browser editing (CORS). Please download it and upload from your device to crop.'
        )
      );
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (loadingImage || loadError) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragState.current?.active) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    setPan(clampPan(dragState.current.originX + dx, dragState.current.originY + dy, zoom));
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragState.current?.active && dragState.current.pointerId === e.pointerId) {
      dragState.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const estimatedDimensions = useMemo(() => {
    if (naturalSize.w <= 0 || totalScale <= 0) {
      return { w: targetMaxWidth, h: Math.round(targetMaxWidth / cropBox.ratio) };
    }
    const rawCropW = cropBox.w / totalScale;
    const outW = Math.max(160, Math.min(Math.round(rawCropW), targetMaxWidth));
    const outH = Math.max(90, Math.round(outW / cropBox.ratio));
    return { w: outW, h: outH };
  }, [cropBox.ratio, cropBox.w, naturalSize.w, targetMaxWidth, totalScale]);

  const handleApplyCrop = () => {
    const img = imgRef.current;
    if (!img || naturalSize.w <= 0 || naturalSize.h <= 0 || totalScale <= 0) return;

    setApplying(true);
    setLoadError(null);
    try {
      const srcX = Math.max(
        0,
        naturalSize.w / 2 - (cropBox.w / 2 + pan.x) / totalScale
      );
      const srcY = Math.max(
        0,
        naturalSize.h / 2 - (cropBox.h / 2 + pan.y) / totalScale
      );
      const srcW = Math.min(naturalSize.w - srcX, cropBox.w / totalScale);
      const srcH = Math.min(naturalSize.h - srcY, cropBox.h / totalScale);

      const safeLimit = uploadMode === 'cloudinary' ? 4_000_000 : Math.min(maxBytes, 520000);
      const mimeType = sourceUrl.startsWith('data:image/png') ? 'image/png' : 'image/jpeg';
      let outW = Math.max(160, Math.min(Math.round(srcW), targetMaxWidth));
      let dataUrl = '';

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas is not supported in this browser.');
      }

      for (let attempt = 0; attempt < 5; attempt++) {
        const outH = Math.max(90, Math.round(outW / cropBox.ratio));
        canvas.width = outW;
        canvas.height = outH;
        ctx.clearRect(0, 0, outW, outH);
        ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, outW, outH);

        if (mimeType === 'image/png') {
          dataUrl = canvas.toDataURL('image/png');
          if (dataUrl.length <= safeLimit) break;
        }

        let quality = uploadMode === 'cloudinary' ? 0.92 : 0.88;
        dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > safeLimit && quality > 0.4) {
          quality -= 0.09;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        if (dataUrl.length <= safeLimit) break;
        outW = Math.max(220, Math.round(outW * 0.72));
      }

      onApply(dataUrl);
    } catch {
      setLoadError(
        t(
          'வெளி இணையப் படத்தைச் செதுக்க முடியவில்லை (CORS தடை). படத்தை உங்கள் கணினியில் பதிவிறக்கி பின்னர் பதிவேற்றவும்.',
          'Unable to crop this external URL due to browser cross-origin restrictions. Please download it and upload from your device.'
        )
      );
    } finally {
      setApplying(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cms-image-crop-title"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
    >
      <div className="max-w-2xl w-full rounded-2xl bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#cfe3f6] dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Crop className="w-4 h-4 text-[#1739a6] dark:text-sky-400" aria-hidden="true" />
            <h3
              id="cms-image-crop-title"
              className="font-serif text-base sm:text-lg font-bold text-[#0b2a6f] dark:text-sky-100"
            >
              {t('பட அளவு, வெட்டு & பெரிதாக்கல்', 'Adjust Image Dimensions, Crop & Zoom')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t('மூடு', 'Close')}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-white hover:bg-[#eaf4fd] dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Interactive Crop Viewport */}
          <div className="rounded-xl bg-slate-950 p-4 flex flex-col items-center justify-center min-h-[280px] sm:min-h-[340px] relative overflow-hidden">
            {loadingImage && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-slate-950/80 text-white">
                <Loader2 className="w-6 h-6 animate-spin text-sky-400" />
                <span className="font-sans text-xs">{t('படம் ஏற்றப்படுகிறது...', 'Loading image...')}</span>
              </div>
            )}

            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={(e) => {
                e.preventDefault();
                const delta = e.deltaY < 0 ? 0.12 : -0.12;
                handleZoomChange(zoom + delta);
              }}
              style={{ width: cropBox.w, height: cropBox.h, maxWidth: '100%' }}
              className="relative overflow-hidden border-2 border-sky-400 shadow-lg flex items-center justify-center select-none touch-none cursor-grab active:cursor-grabbing bg-slate-900"
            >
              {workingSrc && (
                <img
                  ref={imgRef}
                  src={workingSrc}
                  alt={t('படம் வெட்டும் முன்னோட்டம்', 'Image crop preview')}
                  draggable={false}
                  crossOrigin={workingSrc.startsWith('http') ? 'anonymous' : undefined}
                  onLoad={(e) => {
                    const target = e.currentTarget;
                    setNaturalSize({
                      w: target.naturalWidth,
                      h: target.naturalHeight,
                    });
                    setLoadingImage(false);
                  }}
                  onError={() => {
                    setLoadingImage(false);
                    setLoadError(
                      t('படத்தைத் திருத்த முடியவில்லை.', 'Could not load image for cropping.')
                    );
                  }}
                  style={
                    naturalSize.w > 0
                      ? {
                          width: `${dispW}px`,
                          height: `${dispH}px`,
                          maxWidth: 'none',
                          transform: `translate3d(${pan.x}px, ${pan.y}px, 0)`,
                        }
                      : undefined
                  }
                  className="pointer-events-none select-none"
                />
              )}

              {/* Rule of thirds alignment grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
              >
                {Array.from({ length: 9 }).map((_, idx) => (
                  <div key={idx} className="border border-white/20" />
                ))}
              </div>
            </div>

            <p className="mt-3 font-sans text-[11px] text-slate-300 text-center">
              {t(
                'படத்தை நகர்த்த இழுக்கவும் · அளவை மாற்ற சக்கரம் அல்லது கீழுள்ள சறுக்கியைப் பயன்படுத்தவும்',
                'Drag inside the frame to reposition · Use the zoom slider or mouse wheel to zoom'
              )}
            </p>
          </div>

          {loadError && (
            <p className="font-sans text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
              {loadError}
            </p>
          )}

          {/* Controls */}
          <div className="space-y-4">
            {/* Aspect Ratio Selector */}
            <div className="space-y-1.5">
              <span className="font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200 block">
                {t('பட விகிதம் (Aspect Ratio)', 'Frame Aspect Ratio')}
              </span>
              <div className="flex flex-wrap gap-2">
                {ASPECT_OPTIONS.map((opt) => {
                  const active = aspectKey === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setAspectKey(opt.key)}
                      className={`px-3 py-1.5 rounded-lg font-sans text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1739a6] dark:bg-sky-500 border-[#1739a6] dark:border-sky-400 text-white dark:text-slate-950'
                          : 'bg-[#f4f9fe] dark:bg-slate-950 border-[#cfe3f6] dark:border-slate-700 text-[#0b2a6f] dark:text-slate-200 hover:bg-[#eaf4fd] dark:hover:bg-slate-800'
                      }`}
                    >
                      {t(opt.labelTa, opt.labelEn)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Zoom + Rotation + Output Dimensions */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-7 space-y-1.5">
                <div className="flex items-center justify-between font-sans text-xs">
                  <span className="font-bold text-[#0b2a6f] dark:text-sky-200">
                    {t('பெரிதாக்கல் (Zoom)', 'Zoom Level')}
                  </span>
                  <span className="tabular-nums font-semibold text-[#1739a6] dark:text-sky-300">
                    {zoom.toFixed(2)}×
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleZoomChange(zoom - 0.15)}
                    aria-label={t('சிறிதாக்கு', 'Zoom out')}
                    className="p-1.5 rounded-lg border border-[#cfe3f6] dark:border-slate-700 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.02}
                    value={zoom}
                    onChange={(e) => handleZoomChange(Number(e.target.value))}
                    aria-label={t('பெரிதாக்கல் அளவு', 'Zoom level')}
                    className="flex-1 accent-[#1739a6] dark:accent-sky-400 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => handleZoomChange(zoom + 0.15)}
                    aria-label={t('பெரிதாக்கு', 'Zoom in')}
                    className="p-1.5 rounded-lg border border-[#cfe3f6] dark:border-slate-700 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="sm:col-span-5 space-y-1.5">
                <span className="font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200 block">
                  {t('வெளியீட்டு அகலம் (Resolution)', 'Max Output Width')}
                </span>
                <div className="flex items-center gap-1.5">
                  {WIDTH_PRESETS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setTargetMaxWidth(w)}
                      className={`flex-1 py-1.5 rounded-lg font-sans text-[11px] font-semibold tabular-nums border transition-colors cursor-pointer ${
                        targetMaxWidth === w
                          ? 'bg-[#1739a6] dark:bg-sky-500 border-[#1739a6] text-white dark:text-slate-950'
                          : 'bg-[#f4f9fe] dark:bg-slate-950 border-[#cfe3f6] dark:border-slate-700 text-[#0b2a6f] dark:text-slate-300'
                      }`}
                    >
                      {w}px
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs font-sans text-stone-600 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRotate90}
                  disabled={loadingImage}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#cfe3f6] dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 text-[#0b2a6f] dark:text-sky-200 font-medium cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{t('90° சுழற்று', 'Rotate 90°')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#cfe3f6] dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 text-stone-600 dark:text-slate-300 font-medium cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('மீட்டமை', 'Reset')}</span>
                </button>
              </div>

              <span className="tabular-nums font-medium">
                {t('வெளியீடு', 'Output')}: ~{estimatedDimensions.w} × {estimatedDimensions.h} px
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 bg-[#f4f9fe] dark:bg-slate-950 border-t border-[#cfe3f6] dark:border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={applying}
            className="rounded-lg px-4 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#0b2a6f] dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {t('ரத்து', 'Cancel')}
          </button>
          <button
            type="button"
            onClick={handleApplyCrop}
            disabled={loadingImage || applying || naturalSize.w <= 0}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] disabled:opacity-60 text-white px-5 py-2 font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
          >
            {applying ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            <span>{t('செதுக்கிப் பயன்படுத்துக', 'Apply Crop & Dimensions')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
