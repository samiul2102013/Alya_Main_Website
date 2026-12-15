'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { localizeCategory, localizeEmirate, localizeTitle } from '@/lib/localize-category';
import { useHomepageContent } from '@/hooks/useHomepageContent';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Section from '../shared/Section';
import Reveal from '../shared/Reveal';
import Button from '../shared/Button';
import Heading from '../shared/Heading';
import { Link } from '@/i18n/navigation';
import { getPublishedInitiativesPage, type PublicInitiative } from '@/lib/api/initiatives';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=900&auto=format&fit=crop';

interface FallbackInitiative {
  title: string;
  description: string;
  details: string;
  ctaLabel: string;
}

function formatDetails(initiative: PublicInitiative, isArabic: boolean) {
  const category = localizeCategory(initiative.category, isArabic);
  return [category, localizeEmirate(initiative.emirates, isArabic), initiative.startDate, initiative.endDate]
    .filter(Boolean)
    .join(' • ');
}

export default function UpcomingInitiatives() {
  const t = useTranslations('home');
  const locale = useLocale();
  const isArabic = locale === 'ar';
  const { content, localize } = useHomepageContent();
  const [items, setItems] = useState<PublicInitiative[]>([]);

  useEffect(() => {
    let cancelled = false;
    getPublishedInitiativesPage({ page: '1', perPage: '50', listed: '1' })
      .then(({ data }) => {
        if (!cancelled) setItems(data);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const sectionTitle = localize(content?.initiativesTitle ?? '', content?.initiativesTitleAr ?? '') || t('initiativesTitle');
  const sectionSubtitle = localize(content?.initiativesSubtitle ?? '', content?.initiativesSubtitleAr ?? '') || t('initiativesSubtitle');
  const ctaLabel = localize(content?.initiativesCtaLabel ?? '', content?.initiativesCtaLabelAr ?? '') || t('initiativesCta');
  const secondaryCtaLabel =
    localize(content?.initiativesSecondaryCtaLabel ?? '', content?.initiativesSecondaryCtaLabelAr ?? '') ||
    t('initiativesTitle');

  const fallbackList = (t.raw('initiatives') as FallbackInitiative[]) || [];

  const cards = items.length > 0
    ? items.map((initiative) => ({
        key: initiative.id,
        title: localizeTitle(initiative.title, initiative.titleAr, isArabic),
        description: localizeTitle(initiative.subtitle || '', initiative.subtitleAr || '', isArabic),
        details: formatDetails(initiative, isArabic),
        image: initiative.coverImage || FALLBACK_IMAGE,
        href: initiative.slug ? `/initiatives/${initiative.slug}` : '/initiatives',
      }))
    : fallbackList.map((item, index) => ({
        key: `fallback-${index}`,
        title: item.title,
        description: item.description,
        details: item.details,
        image: FALLBACK_IMAGE,
        href: '/initiatives',
      }));

  return (
    <Section background="default" spacing="none" id="initiatives" containerClassName="!max-w-[1440px]" className="py-[64px] sm:py-[80px] scroll-mt-20">
      <div className="flex flex-col gap-[48px] max-w-[1280px] mx-auto">
        <Reveal direction="up">
          <Heading level={2} align="center" subtitle={sectionSubtitle}>
            {sectionTitle}
          </Heading>
        </Reveal>

        <Reveal direction="up">
          <div className="flex flex-col gap-8">
            {cards.map((card) => (
              <div
                key={card.key}
                className="group grid overflow-hidden rounded-[32px] border border-[#E8CFC1] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#781E36] lg:grid-cols-[1.1fr_0.9fr]"
                style={{
                  boxShadow: '0px 2px 4px -2px rgba(0, 0, 0, 0.1), 0px 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
              >
                <div className="relative min-h-[280px] sm:min-h-[360px] overflow-hidden bg-gray-900">
                  {card.image ? (
                    <Image
                      src={card.image}
                      alt={card.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 1024px) 100vw, 610px"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#98142f] via-[#781E36] to-[#3f1220]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-8">
                  <div className="flex flex-col gap-3">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900 leading-snug group-hover:text-[#781E36] transition-colors">
                      {card.title}
                    </h3>
                    {card.description && (
                      <p className="text-sm md:text-base leading-relaxed text-[#6B5B57] line-clamp-4 whitespace-pre-line">
                        {card.description}
                      </p>
                    )}

                    {card.details && (
                      <div className="mt-3 flex items-start gap-2 text-xs font-bold text-[#781E36] bg-[#FAEDE6] p-3 rounded-xl border border-[#E8CFC1]">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#781E36] mt-0.5" />
                        <span>{card.details}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button
                      href={card.href}
                      size="lg"
                      variant="primary"
                      className="w-full sm:w-auto"
                      icon={<ArrowRight className="h-5 w-5 rtl:rotate-180" />}
                    >
                      {ctaLabel}
                    </Button>
                    <Link
                      href="/initiatives"
                      className="inline-flex h-[56px] items-center justify-center rounded-full border border-[#781E36] px-6 text-sm font-bold text-[#781E36] transition-colors hover:bg-[#FAEDE6]"
                    >
                      {secondaryCtaLabel}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
