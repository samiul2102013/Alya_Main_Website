import { getApiBaseUrl } from '@/lib/api/base-url';
export interface PublicInitiative {
  id: string;
  slug: string;
  title: string;
  titleAr: string;
  subtitle?: string;
  subtitleAr?: string;
  category: string;
  emirates: string;
  startDate: string | null;
  endDate: string | null;
  coverImage: string;
  badge: string;
  badgeAr: string;
  officialWebsiteUrl: string;
  websiteButtonLabel?: string;
  websiteButtonLabelAr?: string;
  shareUrl: string;
  isFeatured: boolean;
  isListed?: boolean;
  stage?: 'ongoing' | 'coming_soon';
  status: string;
}

export interface PublicInitiativeDetail extends PublicInitiative {
  description: string;
  descriptionAr: string;
  purpose: string;
  purposeAr: string;
  objectives: string[];
  objectivesAr: string[];
  basicInformation: string[];
  basicInformationAr: string[];
  supportOffered: Record<string, boolean>;
  benefits: string[];
  benefitsAr: string[];
  contact: string[];
  contactAr: string[];
  showAbout: boolean;
  showSupportOffered: boolean;
  showBenefits: boolean;
  showApplicationForm: boolean;
}

export interface InitiativesPage {
  data: PublicInitiative[];
  meta: {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
  };
}

const API_URL = getApiBaseUrl();

export async function getPublishedInitiatives(
  params: Record<string, string> = {},
): Promise<PublicInitiative[]> {
  const qs = new URLSearchParams(params).toString();
  try {
    const res = await fetch(`${API_URL}/initiatives${qs ? `?${qs}` : ''}`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Failed to load initiatives (${res.status})`);
    const json = await res.json();
    if (Array.isArray(json)) return json;
    return (json?.data as PublicInitiative[]) ?? [];
  } catch (error) {
    console.warn('[initiatives] Falling back to empty list:', error);
    return [];
  }
}

export async function getPublishedInitiativesPage(
  params: Record<string, string> = {},
): Promise<InitiativesPage> {
  const qs = new URLSearchParams(params).toString();
  try {
    const res = await fetch(`${API_URL}/initiatives${qs ? `?${qs}` : ''}`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Failed to load initiatives (${res.status})`);
    const json = await res.json();
    return {
      data: (json?.data as PublicInitiative[]) ?? [],
      meta: json?.meta ?? { page: 1, perPage: 10, total: 0, totalPages: 1 },
    };
  } catch (error) {
    console.warn('[initiatives] Falling back to empty page:', error);
    return { data: [], meta: { page: 1, perPage: 10, total: 0, totalPages: 1 } };
  }
}

export async function getFeaturedInitiative(): Promise<PublicInitiativeDetail | null> {
  try {
    const res = await fetch(`${API_URL}/initiatives/featured`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Failed to load featured initiative (${res.status})`);
    }
    return res.json();
  } catch (error) {
    console.warn('[initiatives] Failed to fetch featured initiative:', error);
    return null;
  }
}

export async function getInitiativeBySlug(slug: string): Promise<PublicInitiativeDetail | null> {
  try {
    const res = await fetch(`${API_URL}/initiatives/${slug}`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Failed to load initiative (${res.status})`);
    }
    return res.json();
  } catch (error) {
    console.warn(`[initiatives] Failed to fetch initiative "${slug}":`, error);
    return null;
  }
}