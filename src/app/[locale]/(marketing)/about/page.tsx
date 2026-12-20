import AboutClientPage from './page-client';
import { getAboutContent } from '@/lib/api/about';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const content = await getAboutContent().catch(() => null);
  return <AboutClientPage initialContent={content} />;
}
