import { getApiBaseUrl } from '@/lib/api/base-url';
export interface PublicEmirate {
  id: string;
  slug: string;
  emiratesName: string;
  emiratesNameAr: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  centerCount: string;
  centerCountAr: string;
  image: string;
  status: string;
}

export interface PublicEmirateInitiative {
  id: string;
  slug: string;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  description: string;
  coverImage: string;
  officialWebsiteUrl: string;
  shareUrl: string;
}

export interface PublicEmirateDetail extends PublicEmirate {
  dateTime: string | null;
  contactPhone: string;
  serviceCenters: number;
  websiteUrl: string;
  browseInitiativesUrl?: string;
  showStatus: boolean;
  initiatives: PublicEmirateInitiative[];
}

const API_URL =
  getApiBaseUrl();

export async function getPublishedEmirates(
  params: Record<string, string> = {},
): Promise<PublicEmirate[]> {
  const qs = new URLSearchParams(params).toString();
  try {
    const res = await fetch(`${API_URL}/emirates${qs ? `?${qs}` : ''}`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Failed to load emirates (${res.status})`);
    const json = await res.json();
    if (Array.isArray(json)) return json;
    return (json?.data as PublicEmirate[]) ?? [];
  } catch (error) {
    console.warn('[emirates] Falling back to empty list:', error);
    return [];
  }
}

export async function getEmirateBySlug(
  slug: string,
): Promise<PublicEmirateDetail | null> {
  try {
    const res = await fetch(`${API_URL}/emirates/${slug}`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Failed to load emirate (${res.status})`);
    }
    return res.json();
  } catch (error) {
    console.warn(`[emirates] Failed to fetch emirate "${slug}":`, error);
    return null;
  }
}