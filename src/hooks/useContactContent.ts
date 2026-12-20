'use client';
import { getApiBaseUrl } from '@/lib/api/base-url';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { pickLocalized } from '@/lib/auto-translate';
import { type ContactContent } from '@/lib/api/contact';

export interface ContactData {
  content: ContactContent | null;
  loading: boolean;
  notFound: boolean;
  localize: (en: unknown, ar: unknown) => string;
}

export function useContactContent(initialContent?: ContactContent | null): ContactData {
  const locale = useLocale();
  const isArabic = locale === 'ar';
  const hasInitial = initialContent !== undefined;
  const [clientContent, setClientContent] = useState<ContactContent | null>(null);
  const [loading, setLoading] = useState(!hasInitial);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (hasInitial) return;
    let mounted = true;
    const API_URL = getApiBaseUrl();
    fetch(`${API_URL}/contact`, { cache: 'no-store' })
      .then((res) => {
        if (res.status === 404) {
          if (mounted) setNotFound(true);
          return null;
        }
        if (!res.ok) return null;
        return res.json() as Promise<ContactContent>;
      })
      .then((c) => { if (mounted && c) setClientContent(c); })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [hasInitial]);

  const content = hasInitial ? (initialContent ?? null) : clientContent;

  const localize = (en: unknown, ar: unknown): string => pickLocalized(en, ar, isArabic);

  return {
    content,
    loading: hasInitial ? false : loading,
    notFound: hasInitial ? false : notFound,
    localize,
  };
}
