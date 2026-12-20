'use client';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { localizeCategory, localizeTitle } from '@/lib/localize-category';
import { useHomepageContent } from '@/hooks/useHomepageContent';
import Section from '../shared/Section';
import Reveal from '../shared/Reveal';
import Heading from '../shared/Heading';
import Pagination from '../shared/Pagination';
import { Calendar, ArrowRight, Bookmark } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { getPublishedNewsPage, type PublicNews } from '@/lib/api/news';
import { homeContent } from '@/lib/mock-data/home';

const fallbackImages = homeContent.latestNews.map((n) => n.image.src);
const ITEMS_PER_PAGE = 9;

interface NewsDisplayItem {
  tag: string;
  date: string;
  title: string;
  excerpt: string;
  image: string;
  slug?: string;
}

function mapNewsItems(
  data: PublicNews[],
  arabic: boolean,
  fallbackImgs: string[],
): NewsDisplayItem[] {
  return data.map((n) => ({
    tag: localizeCategory(n.category, arabic) || (arabic ? 'الأخبار' : 'News'),
    date: n.publishedDate || new Date().toISOString().slice(0, 10),
    title: localizeTitle(n.articleTitle, n.articleTitleAr, arabic),
    excerpt: localizeTitle(n.articleTitle, n.articleTitleAr, arabic),
    image: n.coverImage || fallbackImgs[0],
    slug: n.slug,
  }));
}

function useLatestNews(
  fallback: { tag: string; date: string; title: string; excerpt: string }[],
  fallbackImgs: string[],
  isArabic: boolean,
  initialItems?: PublicNews[],
  initialTotalPages?: number,
): { items: NewsDisplayItem[]; page: number; totalPages: number; setPage: (p: number) => void } {
  const hasInitial = initialItems !== undefined;
  const [items, setItems] = useState<NewsDisplayItem[]>(() =>
    hasInitial
      ? mapNewsItems(initialItems as PublicNews[], isArabic, fallbackImgs)
      : fallback.map((n, i) => ({ ...n, image: fallbackImgs[i % fallbackImgs.length] })),
  );
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(hasInitial ? (initialTotalPages ?? 1) : 1);
  const skipInitialPage = useRef(hasInitial);

  useEffect(() => {
    if (skipInitialPage.current && page === 1) {
      skipInitialPage.current = false;
      return;
    }
    let cancelled = false;
    getPublishedNewsPage({ page: String(page), perPage: String(ITEMS_PER_PAGE) })
      .then(({ data, meta }) => {
        if (cancelled) return;
        setItems(mapNewsItems(data, isArabic, fallbackImgs));
        setTotalPages(meta.totalPages);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, isArabic]);

  return { items, page, totalPages, setPage };
}

export default function LatestNews({
  initialItems,
  initialTotalPages,
}: {
  initialItems?: PublicNews[];
  initialTotalPages?: number;
} = {}) {
  const t = useTranslations('home');
  const locale = useLocale();
  const isArabic = locale === 'ar';
  const { content, localize, loading: homepageLoading } = useHomepageContent();
  const fallbackItems = t.raw('news') as { tag: string; date: string; title: string; excerpt: string }[];
  const { items, page, totalPages, setPage } = useLatestNews(
    fallbackItems,
    fallbackImages,
    isArabic,
    initialItems,
    initialTotalPages,
  );
  const onPageChange = useCallback((p: number) => {
    setPage(p);
    // Bug-11: after changing page, scroll back to the top of this section
    // so the new cards are visible without manual scrolling.
    requestAnimationFrame(() => {
      document.getElementById('news')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [setPage]);

  const sectionTitle = localize(content?.newsTitle ?? '', content?.newsTitleAr ?? '') || t('newsTitle');
  const sectionSubtitle = localize(content?.newsSubtitle ?? '', content?.newsSubtitleAr ?? '') || t('newsSubtitle');
  const ctaLabel = localize(content?.newsCtaLabel ?? '', content?.newsCtaLabelAr ?? '') || t('newsReadMore');

  return (
    <Section background="muted" spacing="none" id="news" containerClassName="!max-w-[1440px]" className="py-[64px] sm:py-[80px] scroll-mt-20">
      <div className="flex flex-col gap-[64px]">
        {/* Header Container: width 1280, height 104, gap 16 */}
        <Reveal direction="up">
          <div className="flex flex-col items-center text-center gap-4 min-h-[104px]">
            <Heading
              level={2}
              align="center"
              subtitle={sectionSubtitle}
            >
              {sectionTitle}
            </Heading>
          </div>
        </Reveal>

        {/* Grid of 3 News Cards */}
        {/* Bug-13: key by page so each page remounts and replays its reveal
            deterministically instead of reusing stale animation state. */}
        <div key={page} className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {items.map((news, index) => (
          <Reveal key={index} delay={index * 0.1} direction="up">
            <Link
              href={news.slug ? `/news/article?slug=${encodeURIComponent(news.slug)}` : '/news/article'}
              className="block"
            >
              <div
                className="group flex h-auto min-h-[519px] w-full max-w-[400px] mx-auto flex-col justify-between overflow-hidden rounded-[24px] border border-[#E8CFC1] bg-white transition-all duration-300 hover:-translate-y-2 hover:border-[#781E36]"
                style={{
                  boxShadow:
                    '0px 4px 6px -4px rgba(0, 0, 0, 0.1), 0px 10px 15px -3px rgba(0, 0, 0, 0.1)',
                }}
              >
              {/* News Image */}
              <div className="relative h-[200px] sm:h-[230px] w-full overflow-hidden bg-gray-100">
                <Image
                  src={news.image}
                  alt={news.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 400px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3.5 py-1 text-xs font-bold text-[#781E36] backdrop-blur-md shadow-xs">
                  {news.tag}
                </span>
              </div>

              {/* News Body */}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#6B5B57]">
                    <Calendar className="h-3.5 w-3.5 text-[#781E36]" />
                    <span>{news.date}</span>
                  </div>
                  <h3 className="text-lg font-bold leading-snug text-gray-900 group-hover:text-[#781E36] transition-colors line-clamp-2">
                    {news.title}
                  </h3>
                  <p className="line-clamp-3 text-xs md:text-sm leading-relaxed text-[#6B5B57]">
                    {news.excerpt}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E8CFC1]/60 pt-4 text-xs font-bold text-[#781E36]">
                  <span className="inline-flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                    {ctaLabel} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </span>
                  <Bookmark className="h-4 w-4 text-gray-400 hover:text-[#781E36] transition-colors" />
                </div>
              </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
      {items.length > 0 && (
        <Reveal direction="up">
          <Pagination page={page} totalPages={totalPages} onChange={onPageChange} />
        </Reveal>
      )}
      </div>
    </Section>
  );
}
