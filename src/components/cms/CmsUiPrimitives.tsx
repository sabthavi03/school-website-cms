import {
  AlertCircle,
  CheckCircle2,
  Crop,
  ImagePlus,
  Link2,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, ReactNode, useRef, useState } from 'react';
import { useSchoolContent } from '../../context/SchoolContentContext';
import { useSitePreferences } from '../../context/SitePreferencesContext';
import { MediaAssetMeta } from '../../types/school';
import {
  ALL_CAMPUS_IMAGE_PRESETS,
  CREST_LOGO_PRESET,
  resolveCampusImageSrc,
} from '../../utils/campusAssets';
import {
  isCloudinaryUrl,
  isFirebaseStorageUrl,
  uploadImageToCloudinary,
} from '../../utils/cloudinary';
import { SafeImage } from '../common/SafeImage';
import { ImageCropModal } from './ImageCropModal';

interface BilingualFieldProps {
  labelTa: string;
  labelEn: string;
  valueTa: string;
  valueEn: string;
  onChangeTa: (val: string) => void;
  onChangeEn: (val: string) => void;
  multiline?: boolean;
  rows?: number;
  placeholderTa?: string;
  placeholderEn?: string;
  hint?: string;
  required?: boolean;
}

export function BilingualField({
  labelTa,
  labelEn,
  valueTa,
  valueEn,
  onChangeTa,
  onChangeEn,
  multiline = false,
  rows = 3,
  placeholderTa = '',
  placeholderEn = '',
  hint,
  required = false,
}: BilingualFieldProps) {
  const { t } = useSitePreferences();

  const inputClass =
    'w-full px-3.5 py-2 text-sm font-sans rounded-lg bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 text-[#1b2840] dark:text-slate-100 placeholder:text-stone-400 dark:placeholder:text-slate-500 hover:border-[#5aa9e6] dark:hover:border-sky-500 focus:outline-none focus:border-[#1739a6] dark:focus:border-sky-400 focus:ring-2 focus:ring-[#1739a6]/15 dark:focus:ring-sky-400/20 transition-all duration-200';

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
          {t(labelTa, labelEn)}
          {required && <span className="text-red-600 dark:text-red-400 ml-1">*</span>}
        </span>
        {hint && (
          <span className="font-sans text-[11px] text-stone-500 dark:text-slate-400">
            {hint}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="block font-sans text-[11px] font-semibold uppercase tracking-wider text-[#1f6fc0] dark:text-sky-400">
            தமிழ் (Tamil)
          </label>
          {multiline ? (
            <textarea
              rows={rows}
              value={valueTa}
              onChange={(e) => onChangeTa(e.target.value)}
              placeholder={placeholderTa}
              className={inputClass}
            />
          ) : (
            <input
              type="text"
              value={valueTa}
              onChange={(e) => onChangeTa(e.target.value)}
              placeholder={placeholderTa}
              className={inputClass}
            />
          )}
        </div>

        <div className="space-y-1">
          <label className="block font-sans text-[11px] font-semibold uppercase tracking-wider text-[#1f6fc0] dark:text-sky-400">
            English
          </label>
          {multiline ? (
            <textarea
              rows={rows}
              value={valueEn}
              onChange={(e) => onChangeEn(e.target.value)}
              placeholder={placeholderEn}
              className={inputClass}
            />
          ) : (
            <input
              type="text"
              value={valueEn}
              onChange={(e) => onChangeEn(e.target.value)}
              placeholder={placeholderEn}
              className={inputClass}
            />
          )}
        </div>
      </div>
    </div>
  );
}

interface ImagePickerFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  media?: MediaAssetMeta;
  onMediaChange?: (nextMeta: MediaAssetMeta | undefined) => void;
  uploadFolder?: string;
  previewAspect?: string;
  includeLogoPreset?: boolean;
  compressOptions?: {
    maxWidth?: number;
    maxBytes?: number;
  };
}

export function ImagePickerField({
  label,
  value,
  onChange,
  media,
  onMediaChange,
  uploadFolder = 'general',
  previewAspect = 'aspect-[16/9]',
  includeLogoPreset = false,
  compressOptions,
}: ImagePickerFieldProps) {
  const { pick, t } = useSitePreferences();
  const { mediaAssets } = useSchoolContent();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showPresetGrid, setShowPresetGrid] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [cropSourceUrl, setCropSourceUrl] = useState<string | null>(null);
  const [pendingFilename, setPendingFilename] = useState<string | undefined>(undefined);

  const presets =
    includeLogoPreset && CREST_LOGO_PRESET
      ? [CREST_LOGO_PRESET, ...ALL_CAMPUS_IMAGE_PRESETS]
      : ALL_CAMPUS_IMAGE_PRESETS;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    setPendingFilename(file.name);
    const reader = new FileReader();
    reader.onerror = () => {
      setUploading(false);
      setPendingFilename(undefined);
      setUploadError(t('படத்தைப் பதிவேற்ற முடியவில்லை.', 'Could not read the selected image file.'));
    };
    reader.onload = () => {
      setUploading(false);
      setCropSourceUrl(String(reader.result));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCropApply = async (croppedDataUrl: string) => {
    setCropSourceUrl(null);
    setUploading(true);
    setUploadError(null);
    try {
      const result = await uploadImageToCloudinary(croppedDataUrl, {
        subFolder: uploadFolder,
        maxWidth: compressOptions?.maxWidth ?? 1920,
        originalFilename: pendingFilename,
      });
      onChange(result.secureUrl);
      onMediaChange?.(result.meta);
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : t('Cloudinary பதிவேற்றம் தோல்வியடைந்தது.', 'Failed to upload image to Cloudinary.')
      );
    } finally {
      setUploading(false);
      setPendingFilename(undefined);
    }
  };

  const resolvedCurrentSrc = resolveCampusImageSrc(value);
  const cloudinaryActive = isCloudinaryUrl(value);
  const firebaseLegacyActive = !cloudinaryActive && isFirebaseStorageUrl(value);

  return (
    <div className="space-y-3 rounded-xl border border-[#cfe3f6] dark:border-slate-800 bg-[#f4f9fe]/70 dark:bg-slate-900/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-sans text-xs font-bold text-[#0b2a6f] dark:text-sky-200">
          {label}
        </span>
        <span className="font-sans text-[11px] text-stone-500 dark:text-slate-400">
          {cloudinaryActive
            ? `Cloudinary${media?.width && media?.height ? ` · ${media.width}×${media.height}` : ''}${media?.format ? ` · ${media.format.toUpperCase()}` : ''}`
            : firebaseLegacyActive
            ? t('Firebase Storage (பழைய இணைப்பு)', 'Firebase Storage (Legacy)')
            : t(
                'கணினி / தொலைபேசியிலிருந்து நேரடியாகப் பதிவேற்றலாம்',
                'Upload directly from your computer or phone'
              )}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div
          className={`sm:col-span-5 ${previewAspect} max-h-44 overflow-hidden rounded-xl border border-[#cfe3f6] dark:border-slate-700 bg-white dark:bg-slate-950`}
        >
          <SafeImage
            src={value}
            alt={label}
            optimizeWidth={640}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="sm:col-span-7 flex flex-col gap-2.5">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1739a6] hover:bg-[#0b2a6f] hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white px-3.5 py-2 font-sans text-xs font-semibold cursor-pointer transition-all duration-200"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {uploading
                  ? t('பதிவேற்றுகிறது...', 'Uploading to Cloudinary...')
                  : t('சாதனத்திலிருந்து படம் பதிவேற்றுக', 'Upload Photo from Device')}
              </span>
            </button>

            <button
              type="button"
              disabled={uploading}
              onClick={() => setShowPresetGrid((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 border border-[#cfe3f6] dark:border-slate-700 bg-white dark:bg-slate-950 text-[#0b2a6f] dark:text-sky-200 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:-translate-y-0.5 hover:shadow-xs font-sans text-xs font-medium cursor-pointer transition-all duration-200"
            >
              <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('வளாகப் படங்களிலிருந்து தேர்வு செய்', 'Choose Campus Photo')}</span>
            </button>

            {resolvedCurrentSrc && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => {
                  setUploadError(null);
                  setPendingFilename(media?.originalFilename);
                  setCropSourceUrl(resolvedCurrentSrc);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 border border-[#1739a6]/40 dark:border-sky-500/50 bg-[#eaf4fd] dark:bg-slate-800 text-[#0b2a6f] dark:text-sky-200 hover:bg-[#dcecfb] dark:hover:bg-slate-700 hover:-translate-y-0.5 hover:shadow-xs font-sans text-xs font-semibold cursor-pointer transition-all duration-200"
              >
                <Crop className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('வெட்டு & பெரிதாக்கு', 'Crop / Zoom & Resize')}</span>
              </button>
            )}

            <button
              type="button"
              disabled={uploading}
              onClick={() => setShowUrlInput((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 border border-[#cfe3f6] dark:border-slate-700 bg-white dark:bg-slate-950 text-stone-600 dark:text-slate-300 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:-translate-y-0.5 hover:shadow-xs font-sans text-xs font-medium cursor-pointer transition-all duration-200"
            >
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('இணைய இணைப்பு', 'Web Link')}</span>
            </button>
          </div>

          {uploadError && (
            <p className="font-sans text-xs text-red-600 dark:text-red-400">
              {uploadError}
            </p>
          )}

          {showUrlInput && (
            <input
              type="url"
              value={value.startsWith('data:') ? '' : value}
              onChange={(e) => {
                onChange(e.target.value);
                onMediaChange?.(undefined);
              }}
              placeholder="https://..."
              className="w-full px-3.5 py-1.5 rounded-lg text-xs font-sans bg-white dark:bg-slate-950 border border-[#cfe3f6] dark:border-slate-700 text-[#1b2840] dark:text-slate-100 focus:outline-none focus:border-[#1739a6] focus:ring-2 focus:ring-[#1739a6]/15 transition-all duration-200"
            />
          )}
        </div>
      </div>

      {showPresetGrid && (
        <div className="pt-2 border-t border-[#cfe3f6] dark:border-slate-800 space-y-3">
          {mediaAssets.length > 0 && (
            <div className="space-y-1.5">
              <p className="font-sans text-[11px] font-semibold text-[#1739a6] dark:text-sky-300">
                {t(
                  'Cloudinary-இல் பதிவேற்றிய படங்கள் (மீண்டும் பயன்படுத்த கிளிக் செய்க):',
                  'Uploaded Cloudinary Media (click to reuse):'
                )}
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 max-h-40 overflow-y-auto pr-1">
                {mediaAssets.map((asset) => {
                  const isSelected = value === asset.secureUrl;
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      title={pick(asset.caption) || asset.originalFilename || asset.publicId}
                      onClick={() => {
                        onChange(asset.secureUrl);
                        onMediaChange?.({
                          provider: asset.provider,
                          publicId: asset.publicId,
                          assetId: asset.assetId,
                          secureUrl: asset.secureUrl,
                          width: asset.width,
                          height: asset.height,
                          format: asset.format,
                          bytes: asset.bytes,
                          folder: asset.folder,
                          originalFilename: asset.originalFilename,
                        });
                        setShowPresetGrid(false);
                      }}
                      className={`group relative aspect-[4/3] rounded-lg overflow-hidden border-2 cursor-pointer transition-all duration-200 hover:scale-[1.03] ${
                        isSelected
                          ? 'border-[#1739a6] dark:border-sky-400'
                          : 'border-transparent hover:border-[#5aa9e6]'
                      }`}
                    >
                      <SafeImage
                        src={asset.secureUrl}
                        alt={pick(asset.alt) || asset.originalFilename || 'Media'}
                        optimizeWidth={280}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <p className="font-sans text-[11px] font-semibold text-stone-500 dark:text-slate-400">
              {t(
                'படத்தைத் தேர்வு செய்ய கிளிக் செய்யவும் (அனைத்துப் பழைய வளாகப் படங்களும்):',
                'Click any existing school or event photo below to select:'
              )}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 max-h-64 overflow-y-auto pr-1">
              {presets.map((preset) => {
                const isSelected = resolveCampusImageSrc(value) === preset.src;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={`${preset.label.ta} / ${preset.label.en}`}
                    onClick={() => {
                      onChange(preset.src);
                      onMediaChange?.(undefined);
                      setShowPresetGrid(false);
                    }}
                    className={`group relative aspect-[4/3] rounded-lg overflow-hidden border-2 cursor-pointer transition-all duration-200 hover:scale-[1.03] ${
                      isSelected
                        ? 'border-[#1739a6] dark:border-sky-400'
                        : 'border-transparent hover:border-[#5aa9e6]'
                    }`}
                  >
                    <SafeImage
                      src={preset.src}
                      alt={preset.label.en}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <ImageCropModal
        isOpen={Boolean(cropSourceUrl)}
        sourceUrl={cropSourceUrl || ''}
        defaultPreviewAspect={previewAspect}
        maxWidth={compressOptions?.maxWidth}
        maxBytes={compressOptions?.maxBytes}
        uploadMode="cloudinary"
        onCancel={() => {
          setCropSourceUrl(null);
          setPendingFilename(undefined);
        }}
        onApply={handleCropApply}
      />
    </div>
  );
}

interface ConfirmDeleteDialogProps {
  isOpen: boolean;
  title: string;
  itemName: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteDialog({
  isOpen,
  title,
  itemName,
  busy = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  const { t } = useSitePreferences();
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cms-delete-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-700 p-6 space-y-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h3
            id="cms-delete-title"
            className="font-serif text-lg font-bold text-[#0b2a6f] dark:text-sky-100"
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label={t('மூடு', 'Close')}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-white hover:bg-[#eaf4fd] dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="font-sans text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
          {t(
            `“${itemName}” என்பதை நிரந்தரமாக நீக்க விரும்புகிறீர்களா? இதை மீண்டும் மீட்டெடுக்க முடியாது.`,
            `Are you sure you want to permanently remove “${itemName}”? This action cannot be undone.`
          )}
        </p>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-lg px-4 py-2 border border-[#cfe3f6] dark:border-slate-700 font-sans text-xs font-semibold text-[#0b2a6f] dark:text-slate-200 hover:bg-[#f4f9fe] dark:hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
          >
            {t('ரத்து செய்', 'Cancel')}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 bg-red-600 hover:bg-red-700 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60 text-white font-sans text-xs font-semibold transition-all duration-200 cursor-pointer"
          >
            {busy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{busy ? t('நீக்குகிறது...', 'Deleting...') : t('ஆம், நீக்கு', 'Yes, Delete')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function CmsFeedbackBanner({
  status,
  onClear,
}: {
  status: { type: 'success' | 'error'; message: string } | null;
  onClear: () => void;
}) {
  if (!status) return null;

  let displayMessage = status.message;
  if (status.type === 'error' && displayMessage.startsWith('{')) {
    try {
      const parsed = JSON.parse(displayMessage);
      if (parsed?.error) {
        const baseError = String(parsed.error);
        const codeInfo = parsed.errorCode ? ` (${parsed.errorCode})` : '';
        const pathInfo = parsed.path ? ` [${parsed.operationType || 'write'}: ${parsed.path}]` : '';
        const accountInfo = parsed.authInfo?.email ? ` (${parsed.authInfo.email})` : '';
        displayMessage = baseError.toLowerCase().includes('permission') || parsed.errorCode
          ? `${baseError}${codeInfo}${pathInfo}${accountInfo}`
          : baseError;
      }
    } catch {
      // keep original text
    }
  }

  const isSuccess = status.type === 'success';
  return (
    <div
      role="status"
      className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border font-sans text-xs sm:text-sm ${
        isSuccess
          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
          : 'bg-red-50 dark:bg-red-950/50 border-red-300 dark:border-red-800 text-red-900 dark:text-red-200'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
        )}
        <span>{displayMessage}</span>
      </div>
      <button
        type="button"
        onClick={onClear}
        className="p-1 rounded-lg opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function CmsSectionCard({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-[#cfe3f6] dark:border-slate-800 p-5 sm:p-6 space-y-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#cfe3f6] dark:border-slate-800">
        <div>
          <h2 className="font-serif text-lg sm:text-xl font-bold text-[#0b2a6f] dark:text-sky-100">
            {title}
          </h2>
          {description && (
            <p className="font-sans text-xs text-stone-500 dark:text-slate-400 mt-1">
              {description}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  );
}
