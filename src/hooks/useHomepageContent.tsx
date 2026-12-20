'use client';
import { getApiBaseUrl } from '@/lib/api/base-url';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocale } from 'next-intl';
import { pickLocalized } from '@/lib/auto-translate';
import {
  DEFAULT_SECTION_VISIBILITY,
  resolveSectionVisibility,
  type FloatingCard,
  type HomepageContent,
  type SectionVisibility,
  type StatItem,
} from '@/lib/api/homepage';

export interface HomepageData {
  content: HomepageContent | null;
  loading: boolean;
  notFound: boolean;
  /** Locale-aware helper: returns Arabic value if locale is 'ar' and Arabic value exists, else English */
  localize: (en: unknown, ar: unknown) => string;
  /** Get stats array, returns empty array if no content */
  stats: StatItem[];
  /** Get floating cards, returns empty array if no content */
  floatingCards: FloatingCard[];
  /** Per-section on/off switches from the admin panel. Missing keys default to true. */
  sectionVisibility: SectionVisibility;
}

const HomepageContentContext = createContext<HomepageData | null>(null);

function createHomepageData(
  content: HomepageContent | null,
  loading: boolean,
  notFound: boolean,
  isArabic: boolean,
): HomepageData {
  const localize = (en: unknown, ar: unknown): string => pickLocalized(en, ar, isArabic);
  const sectionVisibility = resolveSectionVisibility(content?.sectionVisibility ?? null);
  return {
    content,
    loading,
    notFound,
    localize,
    stats: content?.stats ?? [],
    floatingCards: content?.heroFloatingCards ?? [],
    sectionVisibility,
  };
}

/**
 * Seeds homepage content fetched on the server (layout/page) so every section
 * renders database content on the first paint — no fallback text flash and no
 * duplicated client requests.
 */
export function HomepageContentProvider({
  content,
  notFound = false,
  children,
}: {
  content: HomepageContent | null;
  notFound?: boolean;
  children: ReactNode;
}) {
  const locale = useLocale();
  const isArabic = locale === 'ar';
  const value = useMemo<HomepageData>(
    () => createHomepageData(content, false, notFound, isArabic),
    [content, notFound, isArabic],
  );
  return <HomepageContentContext.Provider value={value}>{children}</HomepageContentContext.Provider>;
}

/**
 * Provides homepage content. When rendered inside `HomepageContentProvider`
 * the server-prefetched database content is returned immediately; otherwise it
 * fetches the homepage endpoint on the client as a fallback.
 */
export function useHomepageContent(): HomepageData {
  const ctx = useContext(HomepageContentContext);
  const locale = useLocale();
  const isArabic = locale === 'ar';
  const [content, setContent] = useState<HomepageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (ctx) return;
    let mounted = true;
    const API_URL = getApiBaseUrl();
    fetch(`${API_URL}/homepage`, { cache: 'no-store' })
      .then((res) => {
        if (res.status === 404) {
          if (mounted) setNotFound(true);
          return null;
        }
        if (!res.ok) return null;
        return res.json() as Promise<HomepageContent>;
      })
      .then((c) => { if (mounted && c) setContent(c); })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [ctx]);

  const fallbackData = useMemo(
    () => createHomepageData(content, loading, notFound, isArabic),
    [content, loading, notFound, isArabic],
  );

  return ctx ?? fallbackData;
}

export { DEFAULT_SECTION_VISIBILITY };
