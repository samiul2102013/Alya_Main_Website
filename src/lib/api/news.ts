import { getApiBaseUrl } from '@/lib/api/base-url';
export interface PublicNews {
  id: string;
  slug: string;
  articleTitle: string;
  articleTitleAr: string;
  category: string;
  source: string;
  coverImage: string;
  publishedDate: string | null;
  status: string;
}

export interface PublicNewsRelated {
  id: string;
  slug: string;
  articleTitle: string;
  articleTitleAr: string;
  category: string;
  coverImage: string;
  publishedDate: string | null;
}

export interface NewsResource {
  title?: string;
  titleAr?: string;
  url?: string;
  type?: string;
}

export interface PublicNewsDetail extends PublicNews {
  language: string;
  content: string;
  contentAr: string;
  author: string;
  authorAr: string;
  editorialTeam: string;
  organization: string;
  organizationAr: string;
  moc: string;
  city: string;
  cityAr: string;
  emirate: string;
  updatedDate: string | null;
  resources: NewsResource[];
  shareUrl: string;
  showArticleInfo: boolean;
  showRelatedResources: boolean;
  showShare: boolean;
  showRelatedStories: boolean;
  relatedStories: PublicNewsRelated[];
}

export interface PaginationMeta {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

const API_URL =
  getApiBaseUrl();

export async function getPublishedNews(
  params: Record<string, string> = {},
): Promise<PublicNews[]> {
  const qs = new URLSearchParams(params).toString();
  try {
    const res = await fetch(`${API_URL}/news${qs ? `?${qs}` : ''}`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Failed to load news (${res.status})`);
    const json = await res.json();
    if (Array.isArray(json)) return json;
    return (json?.data as PublicNews[]) ?? [];
  } catch (e) {
    console.warn('[news] Falling back to empty list:', e);
    return [];
  }
}

export async function getPublishedNewsPage(
  params: Record<string, string> = {},
): Promise<{ data: PublicNews[]; meta: PaginationMeta }> {
  const qs = new URLSearchParams(params).toString();
  try {
    const res = await fetch(`${API_URL}/news${qs ? `?${qs}` : ''}`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Failed to load news (${res.status})`);
    const json = await res.json();
    if (Array.isArray(json)) {
      return { data: json, meta: { page: 1, perPage: json.length, total: json.length, totalPages: 1 } };
    }
    return {
      data: (json?.data as PublicNews[]) ?? [],
      meta: (json?.meta as PaginationMeta) ?? { page: 1, perPage: 10, total: 0, totalPages: 1 },
    };
  } catch (e) {
    console.warn('[news] Falling back to empty list:', e);
    return { data: [], meta: { page: 1, perPage: 9, total: 0, totalPages: 1 } };
  }
}

export async function getNewsBySlug(slug: string): Promise<PublicNewsDetail | null> {
  try {
    const res = await fetch(`${API_URL}/news/${slug}`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      if (res.status === 404) return null;
      throw new Error(`Failed to load news (${res.status})`);
    }
    return res.json();
  } catch (e) {
    console.warn(`[news] Failed to fetch article "${slug}":`, e);
    return null;
  }
}
