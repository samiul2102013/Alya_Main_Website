import type { Metadata } from 'next';
import { Inter, Noto_Sans_Arabic } from 'next/font/google';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ScrollToTop from '@/components/shared/ScrollToTop';
import { routing } from '@/i18n/routing';
import { getFooterContent } from '@/lib/api/footer';
import { getPresentations } from '@/lib/api/presentations';
import { getAboutContent } from '@/lib/api/about';
import { getContactContent } from '@/lib/api/contact';
import '../globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const arabic = Noto_Sans_Arabic({ subsets: ['arabic'], variable: '--font-arabic' });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Wileef.ae',
  description:
    'Official UAE platform dedicated to empowering Emirati families through comprehensive marriage guidance, financial grants, and community support.',
  icons: {
    icon: '/Static/favicon.png?v=2',
    shortcut: '/Static/favicon.png?v=2',
    apple: '/Static/favicon.png?v=2',
  },
};

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  // Server-prefetch shared CMS content (footer + nav visibility) so the very
  // first paint already uses database state — no fallback flash or flicker.
  const [footerContent, presentations, aboutContent, contactContent] = await Promise.all([
    getFooterContent().catch(() => null),
    getPresentations().catch(() => []),
    getAboutContent().catch(() => null),
    getContactContent().catch(() => null),
  ]);

  const presentKeys = new Set(presentations.map((p) => p.key));
  const hiddenPages: string[] = [];
  for (const key of ['shorts', 'news', 'initiatives', 'consultation', 'emirates']) {
    const presentation = presentations.find((p) => p.key === key);
    if (!presentation || !presentKeys.has(key)) hiddenPages.push(key);
  }
  if (!aboutContent || (aboutContent as { published?: boolean }).published === false) hiddenPages.push('about');
  if (!contactContent || (contactContent as { published?: boolean }).published === false) hiddenPages.push('contact');

  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${inter.variable} ${arabic.variable} h-full antialiased`}
    >
      <head>
        <meta name="color-scheme" content="light" />
      </head>
      <body className="min-h-full flex flex-col bg-white text-gray-900">
        <NextIntlClientProvider>
          <Navbar initialHiddenPages={hiddenPages} />
          <main className="flex-1 pt-[72px] md:pt-[100px]">{children}</main>
          <Footer initialContent={footerContent} />
          <ScrollToTop />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
