import EmirateDetailClientPage from './page-client';
import { getEmirateBySlug } from '@/lib/api/emirates';

export const dynamic = 'force-dynamic';

export default async function EmirateDetailPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const slug = (name || '').toLowerCase().replace(/\s+/g, '-');
  const detail = await getEmirateBySlug(slug).catch(() => null);
  return <EmirateDetailClientPage initialDetail={detail} />;
}
