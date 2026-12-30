'use client';
import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { useHomepageContent } from '@/hooks/useHomepageContent';
import { Link, useRouter } from '@/i18n/navigation';
import { localizeTitle } from '@/lib/localize-category';
import { emirateSlugFromName } from '@/lib/emirate-slugs';
import Section from '../shared/Section';
import Reveal from '../shared/Reveal';
import Heading from '../shared/Heading';
import Pagination from '../shared/Pagination';
import { MapPin, Building2, ChevronRight } from 'lucide-react';
import { getPublishedEmirates, type PublicEmirate } from '@/lib/api/emirates';

const EMIRATES_PER_PAGE = 6;

const fallbackImages = [
  'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1518684079-3c830dcef090?q=80&w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?q=80&w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1465414829459-d228b58caf6e?q=80&w=600&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1528702748617-c64d49f918af?q=80&w=600&auto=format&fit=crop',
];

interface EmirateItem {
  slug: string;
  name: string;
  title: string;
  centerCount: string;
  image: string;
}

function mapEmirateItems(list: PublicEmirate[], isArabic: boolean): EmirateItem[] {
  return list.map((e, i) => ({
    slug: e.slug,
    name: localizeTitle(e.emiratesName, e.emiratesNameAr, isArabic),
    title: localizeTitle(e.title || e.emiratesName, e.titleAr || e.emiratesNameAr, isArabic),
    centerCount: localizeTitle(e.centerCount, e.centerCountAr, isArabic),
    image: e.image || fallbackImages[i % fallbackImages.length],
  }));
}

export default function ExploreByEmirate({
  initialEmirates,
}: {
  initialEmirates?: PublicEmirate[];
} = {}) {
  const t = useTranslations('home');
  const locale = useLocale();
  const isArabic = locale === 'ar';
  const { content, localize, loading: homepageLoading } = useHomepageContent();
  const hasInitial = initialEmirates !== undefined;
  const fallback = t.raw('emirates') as { slug?: string; name: string; title: string; centerCount: string }[];
  const fallbackItems: EmirateItem[] = fallback.map((item, i) => ({
    slug: item.slug || emirateSlugFromName(item.name) || item.name.toLowerCase().replace(/\s+/g, '-'),
    ...item,
    image: fallbackImages[i % fallbackImages.length],
  }));
  const [items, setItems] = useState<EmirateItem[]>(() =>
    hasInitial && initialEmirates?.length
      ? mapEmirateItems(initialEmirates as PublicEmirate[], isArabic)
      : fallbackItems,
  );
  const [page, setPage] = useState(1);
  const router = useRouter();
  const isCapital = (index: number) => index === 0;

  // Bug-11: after changing page, scroll back to the top of this section
  // so the new cards are visible without manual scrolling.
  function handlePageChange(p: number) {
    setPage(p);
    requestAnimationFrame(() => {
      document.getElementById('emirates')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  const totalPages = Math.max(1, Math.ceil(items.length / EMIRATES_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = items.slice(
    (safePage - 1) * EMIRATES_PER_PAGE,
    safePage * EMIRATES_PER_PAGE,
  );

  const sectionTitle = localize(content?.emiratesTitle ?? '', content?.emiratesTitleAr ?? '') || t('emiratesTitle');
  const sectionSubtitle = localize(content?.emiratesSubtitle ?? '', content?.emiratesSubtitleAr ?? '') || t('emiratesSubtitle');
  const capitalLabel = localize(content?.emiratesCapitalLabel ?? '', content?.emiratesCapitalLabelAr ?? '') || t('capitalRegion');
  const hqLabel = localize(content?.emiratesHeadquartersLabel ?? '', content?.emiratesHeadquartersLabelAr ?? '') || t('mainHeadquarters');
  const ctaLabel = localize(content?.emiratesCtaLabel ?? '', content?.emiratesCtaLabelAr ?? '') || t('exploreCenters');

  useEffect(() => {
    if (hasInitial) return;
    let cancelled = false;
    getPublishedEmirates()
      .then((list) => {
        if (cancelled || !list?.length) return;
        setItems(mapEmirateItems(list, isArabic));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isArabic, hasInitial]);

  return (
    <Section background="default" spacing="none" id="emirates" className="py-[64px] sm:py-[80px] scroll-mt-20">
      {/* Text Header Container Info: width 1280, height 104, gap 16 */}
      <Reveal direction="up">
        <div className="flex flex-col items-center text-center gap-4 min-h-[104px] mb-12">
          <Heading
            level={2}
            align="center"
            subtitle={sectionSubtitle}
          >
            {sectionTitle}
          </Heading>
        </div>
      </Reveal>

      {/* Uniform Grid: All 7 Emirate Cards Share the Same Size on Every Breakpoint */}
      <div className="flex flex-wrap justify-center gap-5 sm:gap-6 max-w-[1280px] mx-auto">
        {pagedItems.map((item, index) => (
          <Reveal key={index} delay={index * 0.1} direction="up" className="w-full sm:w-[calc(50%-12px)] lg:w-[calc((100%-48px)/3)]">
            <div
              role="link"
              tabIndex={0}
              aria-label={`${item.title} — ${ctaLabel}`}
              onClick={() => router.push(item.slug ? `/emirates/${item.slug}` : '/emirates')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  router.push(item.slug ? `/emirates/${item.slug}` : '/emirates');
                }
              }}
              className="group relative flex h-[320px] sm:h-[340px] lg:h-[380px] w-full flex-col justify-between overflow-hidden rounded-[24px] bg-white p-6 transition-all duration-500 hover:-translate-y-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#781E36]"
              style={{
                boxShadow:
                  '0px 1px 2px -1px rgba(0, 0, 0, 0.1), 0px 1px 3px 0px rgba(0, 0, 0, 0.1)',
              }}
            >
              <Image
                src={item.image}
                alt={item.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 420px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />

              {/* Top Emirate Badge */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#781E36] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-md">
                  {isCapital((safePage - 1) * EMIRATES_PER_PAGE + index) && `${capitalLabel} • `}
                  {item.name}
                </span>
                <span className="hidden items-center gap-1 text-xs font-semibold text-white/90 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 sm:flex">
                  <MapPin className="h-3.5 w-3.5 text-[#E8CFC1]" />
                  {hqLabel}
                </span>
              </div>

              {/* Bottom Content Info */}
              <div className="relative z-10 text-white flex flex-col gap-3">
                <h3 className="text-xl sm:text-2xl font-extrabold leading-tight">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-200 flex items-center gap-2 font-medium">
                  <Building2 className="h-4 w-4 text-[#E8CFC1] shrink-0" />
                  {item.centerCount}
                </p>
                <Link href={item.slug ? `/emirates/${item.slug}` : '/emirates'} className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-[#E8CFC1] group-hover:translate-x-2 transition-transform">
                  <span>{ctaLabel}</span>
                  <ChevronRight className="h-5 w-5 rtl:rotate-180" />
                </Link>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      {totalPages > 1 && (
        <div className="mt-10 flex justify-center">
          <Pagination page={safePage} totalPages={totalPages} onChange={handlePageChange} />
        </div>
      )}
    </Section>
  );
}
