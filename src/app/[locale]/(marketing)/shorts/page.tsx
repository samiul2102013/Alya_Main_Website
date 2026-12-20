import ClientPage from './page-client';
import { getPresentation } from '@/lib/api/presentations';

export const dynamic = 'force-dynamic';

export default async function ShortsPage() {
  const initialPresentation = await getPresentation('shorts').catch(() => null);
  return <ClientPage initialPresentation={initialPresentation} />;
}
