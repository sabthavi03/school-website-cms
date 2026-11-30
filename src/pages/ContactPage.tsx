import {
  Building2,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { useState } from 'react';
import { FacebookLogoIcon } from '../components/common/FacebookLogoIcon';
import { PageHeroBanner } from '../components/common/PageHeroBanner';
import { CampusMap } from '../components/contact/CampusMap';
import { useSchoolContent } from '../context/SchoolContentContext';
import { useSitePreferences } from '../context/SitePreferencesContext';
import { normalizeExternalHttpUrl, normalizeTelHref } from '../utils/socialLinks';

export function ContactPage() {
  const { language, pick, t } = useSitePreferences();
  const { settings, pageBanners } = useSchoolContent();
  const banner = pageBanners.contact;
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);
  const facebookHref = normalizeExternalHttpUrl(settings.facebookUrl);
  const telHref = normalizeTelHref(settings.phone);

  const handleCopy = (field: 'phone' | 'email', value: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div>
      <PageHeroBanner
        title={pick(banner.title)}
        description={pick(banner.description)}
        imageSrc={banner.imageSrc}
      />

      <div className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 space-y-5 font-sans text-sm text-stone-700 dark:text-slate-300">
            <h2 className="font-serif text-xl font-bold text-[#0b2a6f] dark:text-sky-100 pb-2 border-b border-[#cfe3f6] dark:border-slate-800">
              {pick(settings.contactSectionHeading)}
            </h2>

            <dl className="divide-y divide-[#e1eefa] dark:divide-slate-800">
              <div className="py-3.5 flex items-start gap-3">
                <Building2 className="w-4 h-4 text-[#1f6fc0] dark:text-sky-400 mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-stone-500 dark:text-slate-400">
                    {t('கல்லூரி', 'College')}
                  </dt>
                  <dd className="font-semibold text-[#0b2a6f] dark:text-sky-100 mt-0.5">
                    {language === 'ta' ? settings.nameTa : settings.nameEn}
                  </dd>
                </div>
              </div>

              <div className="py-3.5 flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#1f6fc0] dark:text-sky-400 mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-stone-500 dark:text-slate-400">
                    {t('முகவரி', 'Address')}
                  </dt>
                  <dd className="mt-0.5">{pick(settings.locationFull)}</dd>
                </div>
              </div>

              <div className="py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#1f6fc0] dark:text-sky-400 mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-stone-500 dark:text-slate-400">
                      {t('தொலைபேசி', 'Telephone')}
                    </dt>
                    <dd className="mt-0.5 tabular-nums">
                      <a
                        href={telHref || `tel:${settings.phone}`}
                        className="text-[#1739a6] dark:text-sky-300 hover:underline font-semibold"
                      >
                        {settings.phone}
                      </a>
                    </dd>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('phone', settings.phone)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#cfe3f6] dark:border-slate-700 text-xs font-medium text-[#0b2a6f] dark:text-sky-200 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:border-[#5aa9e6] dark:hover:border-sky-500 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1739a6] dark:text-sky-400" aria-hidden="true" />
                      <span>{t('நகலெடுக்கப்பட்டது', 'Copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('நகலெடு', 'Copy')}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#1f6fc0] dark:text-sky-400 mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-stone-500 dark:text-slate-400">
                      {t('மின்னஞ்சல்', 'Email')}
                    </dt>
                    <dd className="mt-0.5">
                      <a
                        href={`mailto:${settings.email}`}
                        className="text-[#1739a6] dark:text-sky-300 hover:underline font-semibold"
                      >
                        {settings.email}
                      </a>
                    </dd>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('email', settings.email)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#cfe3f6] dark:border-slate-700 text-xs font-medium text-[#0b2a6f] dark:text-sky-200 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:border-[#5aa9e6] dark:hover:border-sky-500 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1739a6] dark:text-sky-400" aria-hidden="true" />
                      <span>{t('நகலெடுக்கப்பட்டது', 'Copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('நகலெடு', 'Copy')}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="py-3.5 flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#1f6fc0] dark:text-sky-400 mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-stone-500 dark:text-slate-400">
                    {t('அலுவலக நேரம்', 'Office Hours')}
                  </dt>
                  <dd className="mt-0.5">{pick(settings.officeHours)}</dd>
                </div>
              </div>

              {facebookHref && (
                <div className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <FacebookLogoIcon className="w-4 h-4 text-[#1f6fc0] dark:text-sky-400 mt-1 shrink-0" />
                    <div className="min-w-0">
                      <dt className="text-xs text-stone-500 dark:text-slate-400">
                        {t('முகநூல் பக்கம்', 'Facebook Page')}
                      </dt>
                      <dd className="mt-0.5 truncate">
                        <a
                          href={facebookHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#1739a6] dark:text-sky-300 hover:underline font-semibold"
                        >
                          {language === 'ta'
                            ? `${settings.nameTa} — முகநூல்`
                            : `${settings.nameEn} on Facebook`}
                        </a>
                      </dd>
                    </div>
                  </div>
                  <a
                    href={facebookHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#cfe3f6] dark:border-slate-700 text-xs font-medium text-[#0b2a6f] dark:text-sky-200 hover:bg-[#eaf4fd] dark:hover:bg-slate-800 hover:border-[#5aa9e6] dark:hover:border-sky-500 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200 whitespace-nowrap shrink-0"
                  >
                    <span>{t('பக்கத்தைப் பார்', 'Visit Page')}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </dl>
          </div>

          <div className="lg:col-span-7">
            <CampusMap />
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
