import StaticContentPage from '@/components/shared/StaticContentPage';
import { getPrivacyPolicy } from '@/lib/api/settings';

export const dynamic = 'force-dynamic';

export default async function PrivacyPolicyPage() {
  const initialData = await getPrivacyPolicy().catch(() => null);
  return <StaticContentPage type="privacy" initialData={initialData} />;
}
