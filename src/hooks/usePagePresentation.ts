'use client';
import { getApiBaseUrl } from '@/lib/api/base-url';
import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { pickLocalized } from '@/lib/auto-translate';
import type { PagePresentation } from '@/lib/api/presentations';

export interface PresentationFallback {
  title: string;
  description: string;
  heroImage: string;
  badge?: string;
}

export interface PagePresentationData {
  title: string;
  description: string;
  heroImage: string;
  badge: string | null;
  loading: boolean;
  notFound: boolean;
  presentation: PagePresentation | null;
}

function mapPresentation(
  p: PagePresentation | null | undefined,
  fallback: PresentationFallback,
  isArabic: boolean,
  loading = false,
): PagePresentationData {
  if (!p) {
    return {
      title: fallback.title,
      description: fallback.description,
      heroImage: fallback.heroImage,
      badge: fallback.badge ?? null,
      loading,
      notFound: !loading,
      presentation: null,
    };
  }
  return {
    title: pickLocalized(p.title, p.titleAr, isArabic) || fallback.title,
    description: pickLocalized(p.description, p.descriptionAr, isArabic) || fallback.description,
    heroImage: p.heroImage || fallback.heroImage,
    badge: p.badge || fallback.badge || null,
    loading: false,
    notFound: false,
    presentation: p,
  };
}

/**
 * Load the page presentation (hero title / description / image) from the backend for a
 * given section. Localizes using the active locale and falls back to the provided i18n
 * strings and a relevant hero image only when the backend has no content yet.
 *
 * When the server route passes `initialPresentation` (DB content fetched on the
 * server), that data is used for the very first paint and no client request is
 * made — preventing hard-coded fallback content from flashing before CMS text.
 */
export function usePagePresentation(
  key: string,
  fallback: PresentationFallback,
  initialPresentation?: PagePresentation | null,
): PagePresentationData {
  const locale = useLocale();
  const isArabic = locale === 'ar';
  const hasInitial = initialPresentation !== undefined;

  const [data, setData] = useState<PagePresentationData>(() => ({
    title: fallback.title,
    description: fallback.description,
    heroImage: fallback.heroImage,
    badge: fallback.badge ?? null,
    loading: true,
    notFound: false,
    presentation: null,
  }));

  const fallbackTitle = fallback.title;
  const fallbackDescription = fallback.description;
  const fallbackHero = fallback.heroImage;
  const fallbackBadge = fallback.badge;

  useEffect(() => {
    if (hasInitial) return;
    let mounted = true;
    const API_URL = getApiBaseUrl();
    fetch(`${API_URL}/presentations/${encodeURIComponent(key)}`, { cache: 'no-store' })
      .then((res) => {
        if (res.status === 404) {
          if (mounted) setData((s) => ({ ...s, loading: false, notFound: true }));
          return null;
        }
        if (!res.ok) {
          if (mounted) setData((s) => ({ ...s, loading: false }));
          return null;
        }
        return res.json() as Promise<PagePresentation>;
      })
      .then((p) => {
        if (!mounted || !p) return;
        setData(mapPresentation(p, {
          title: fallbackTitle,
          description: fallbackDescription,
          heroImage: fallbackHero,
          badge: fallbackBadge,
        }, isArabic));
      })
      .catch(() => {
        if (mounted) setData((s) => ({ ...s, loading: false }));
      });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, locale, fallbackTitle, fallbackDescription, fallbackHero, fallbackBadge, hasInitial]);

  if (hasInitial) {
    return mapPresentation(initialPresentation ?? null, fallback, isArabic);
  }
  return data;
}
