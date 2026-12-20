import HomePageClient, { type HomeInitialSections } from '@/components/home/HomePageClient';
import { getHomepageContent } from '@/lib/api/homepage';
import { getPublishedShorts } from '@/lib/api/shorts';
import { getPublishedNewsPage } from '@/lib/api/news';
import { getPublishedInitiativesPage } from '@/lib/api/initiatives';
import { getPublishedConsultationsPage } from '@/lib/api/consultations';
import { getPublishedEmirates } from '@/lib/api/emirates';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const [content, shorts, news, initiatives, consultations, emirates] = await Promise.all([
    getHomepageContent().catch(() => null),
    getPublishedShorts().catch(() => []),
    getPublishedNewsPage({ page: '1', perPage: '9' }).catch(() => ({
      data: [],
      meta: { page: 1, perPage: 9, total: 0, totalPages: 1 },
    })),
    getPublishedInitiativesPage({ page: '1', perPage: '50', listed: '1' }).catch(() => ({
      data: [],
      meta: { page: 1, perPage: 50, total: 0, totalPages: 1 },
    })),
    getPublishedConsultationsPage({ page: '1', perPage: '6', free: '1' }).catch(() => ({
      data: [],
      meta: { page: 1, perPage: 6, total: 0, totalPages: 1 },
    })),
    getPublishedEmirates().catch(() => []),
  ]);

  const initialSections: HomeInitialSections = {
    shorts,
    news: news.data,
    newsTotalPages: news.meta.totalPages,
    initiatives: initiatives.data,
    consultations: consultations.data,
    consultationsTotalPages: consultations.meta.totalPages,
    emirates,
  };

  return (
    <HomePageClient
      key={locale}
      initialContent={content}
      initialSections={initialSections}
    />
  );
}
