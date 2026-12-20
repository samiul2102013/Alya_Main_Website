import ArticleClientPage from './page-client';
import { getNewsBySlug, getPublishedNews } from '@/lib/api/news';

export const dynamic = 'force-dynamic';

export default async function NewsArticlePage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const { slug } = await searchParams;
  let detail = slug ? await getNewsBySlug(slug).catch(() => null) : null;
  if (!slug && !detail) {
    const list = await getPublishedNews().catch(() => []);
    if (list?.[0]) {
      detail = await getNewsBySlug(list[0].slug).catch(() => null);
    }
  }
  return <ArticleClientPage initialDetail={detail} />;
}
