import ContactClientPage from './page-client';
import { getContactContent } from '@/lib/api/contact';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const content = await getContactContent().catch(() => null);
  return <ContactClientPage initialContent={content} />;
}
