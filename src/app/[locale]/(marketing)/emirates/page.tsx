import ClientPage from './page-client';
import { getPresentation } from '@/lib/api/presentations';

export const dynamic = 'force-dynamic';

export default async function EmiratesPage() {
  const initialPresentation = await getPresentation('emirates').catch(() => null);
  return <ClientPage initialPresentation={initialPresentation} />;
}
