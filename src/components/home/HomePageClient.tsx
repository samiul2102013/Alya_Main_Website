'use client';
import React from 'react';
import { useLocale } from 'next-intl';
import Hero from '@/components/sections/Hero';
import FeatureGrid from '@/components/sections/FeatureGrid';
import MarriageShorts from '@/components/sections/MarriageShorts';
import LatestNews from '@/components/sections/LatestNews';
import UpcomingInitiatives from '@/components/sections/UpcomingInitiatives';
import ConsultationSessions from '@/components/sections/ConsultationSessions';
import ExploreByEmirate from '@/components/sections/ExploreByEmirate';
import CTA from '@/components/sections/CTA';
import {
  HomepageContentProvider,
  useHomepageContent,
  DEFAULT_SECTION_VISIBILITY,
} from '@/hooks/useHomepageContent';
import type { HomepageContent } from '@/lib/api/homepage';
import type { PublicShort } from '@/lib/api/shorts';
import type { PublicNews } from '@/lib/api/news';
import type { PublicInitiative } from '@/lib/api/initiatives';
import type { PublicConsultation } from '@/lib/api/consultations';
import type { PublicEmirate } from '@/lib/api/emirates';

export interface HomeInitialSections {
  shorts: PublicShort[];
  news: PublicNews[];
  newsTotalPages: number;
  initiatives: PublicInitiative[];
  consultations: PublicConsultation[];
  consultationsTotalPages: number;
  emirates: PublicEmirate[];
}

interface HomePageClientProps {
  initialContent: HomepageContent | null;
  initialSections: HomeInitialSections;
}

export default function HomePageClient({ initialContent, initialSections }: HomePageClientProps) {
  return (
    <HomepageContentProvider content={initialContent}>
      <HomeSections initialSections={initialSections} />
    </HomepageContentProvider>
  );
}

function HomeSections({ initialSections }: { initialSections: HomeInitialSections }) {
  const { sectionVisibility, notFound } = useHomepageContent();
  const locale = useLocale();
  const vis = { ...DEFAULT_SECTION_VISIBILITY, ...sectionVisibility };

  if (notFound) {
    return (
      <div className="bg-white min-h-[60vh] flex flex-col items-center justify-center gap-4 p-8">
        <p className="text-base font-normal text-[#6B5B57]">{locale === 'ar' ? 'المحتوى غير متوفر.' : 'This content is not available.'}</p>
      </div>
    );
  }

  return (
    <>
      <Hero />
      {vis.stats && <FeatureGrid />}
      {vis.shorts && <MarriageShorts initialVideos={initialSections.shorts} />}
      {vis.news && (
        <LatestNews
          initialItems={initialSections.news}
          initialTotalPages={initialSections.newsTotalPages}
        />
      )}
      {vis.initiatives && <UpcomingInitiatives initialItems={initialSections.initiatives} />}
      {vis.consultations && (
        <ConsultationSessions
          initialItems={initialSections.consultations}
          initialTotalPages={initialSections.consultationsTotalPages}
        />
      )}
      {vis.emirates && <ExploreByEmirate initialEmirates={initialSections.emirates} />}
      {vis.cta && <CTA />}
    </>
  );
}
