import { getApiBaseUrl } from '@/lib/api/base-url';
export interface ShortResource {
  title?: string;
  titleAr?: string;
  url?: string;
  type?: string;
}

export interface PublicShort {
  id: string;
  videoTitle: string;
  videoTitleAr: string;
  slug: string;
  category: string;
  categoryAr?: string;
  organization: string;
  organizationAr?: string;
  maritalStage: string;
  maritalStageAr?: string;
  duration: string;
  coverImage: string;
  views: number;
  publishedAt: string | null;
  status: string;
}

export interface PublicShortDetail extends PublicShort {
  family: string;
  language: string;
  videoUrl: string;
  speaker: string;
  speakerAr: string;
  description: string;
  descriptionAr: string;
  keyTopics: string[];
  keyTopicsAr?: string[];
  resources: ShortResource[];
  resourcesAr?: ShortResource[];
  shareUrl: string;
  lastUpdated: string | null;
  showKeyTopics: boolean;
  showResources: boolean;
  showShare: boolean;
  showSpeaker: boolean;
  showViews: boolean;
  showRelated: boolean;
  relatedVideos: PublicShort[];
}

const API_URL =
  getApiBaseUrl();

export interface PaginationMeta {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

export async function getPublishedShorts(
  params: Record<string, string> = {},
): Promise<PublicShort[]> {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${API_URL}/shorts${qs ? `?${qs}` : ''}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Failed to load shorts (${res.status})`);
  const json = await res.json();
  if (Array.isArray(json)) return json;
  return (json?.data as PublicShort[]) ?? [];
}

export async function getPublishedShortsPage(
  params: Record<string, string> = {},
): Promise<{ data: PublicShort[]; meta: PaginationMeta }> {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${API_URL}/shorts${qs ? `?${qs}` : ''}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Failed to load shorts (${res.status})`);
  const json = await res.json();
  if (Array.isArray(json)) {
    return { data: json, meta: { page: 1, perPage: json.length, total: json.length, totalPages: 1 } };
  }
  return {
    data: (json?.data as PublicShort[]) ?? [],
    meta: (json?.meta as PaginationMeta) ?? { page: 1, perPage: 10, total: 0, totalPages: 1 },
  };
}

export async function getShortBySlug(slug: string, locale?: string): Promise<PublicShortDetail> {
  const qs = locale ? `?locale=${encodeURIComponent(locale)}` : '';
  const res = await fetch(`${API_URL}/shorts/${slug}${qs}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to load short (${res.status})`);
  return res.json();
}