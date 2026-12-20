import ClientPage from './page-client';
import { getPresentation } from '@/lib/api/presentations';

export const dynamic = 'force-dynamic';

export default async function ConsultationPage() {
  const initialPresentation = await getPresentation('consultation').catch(() => null);
  return <ClientPage initialPresentation={initialPresentation} />;
}
