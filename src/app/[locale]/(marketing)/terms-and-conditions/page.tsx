import StaticContentPage from '@/components/shared/StaticContentPage';
import { getTerms } from '@/lib/api/settings';

export const dynamic = 'force-dynamic';

export default async function TermsPage() {
  const initialData = await getTerms().catch(() => null);
  return <StaticContentPage type="terms" initialData={initialData} />;
}
