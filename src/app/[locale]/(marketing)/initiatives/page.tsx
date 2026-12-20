import ClientPage from './page-client';
import { getPresentation } from '@/lib/api/presentations';

export const dynamic = 'force-dynamic';

export default async function InitiativesPage() {
  const initialPresentation = await getPresentation('initiatives').catch(() => null);
  return <ClientPage initialPresentation={initialPresentation} />;
}
