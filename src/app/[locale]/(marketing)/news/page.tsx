import ClientPage from './page-client';
import { getPresentation } from '@/lib/api/presentations';

export const dynamic = 'force-dynamic';

export default async function NewsPage() {
  const initialPresentation = await getPresentation('news').catch(() => null);
  return <ClientPage initialPresentation={initialPresentation} />;
}
