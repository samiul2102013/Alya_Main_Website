import { getApiBaseUrl } from '@/lib/api/base-url';
export interface PublicStaticPage {
  content: string;
  updated_at: string | null;
}

const API_URL =
  getApiBaseUrl();

export async function getPrivacyPolicy(): Promise<PublicStaticPage | null> {
  try {
    const res = await fetch(`${API_URL}/privacy/`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Failed to load privacy policy (${res.status})`);
    return res.json();
  } catch (e) {
    console.warn('[privacy] Falling back to empty content:', e);
    return null;
  }
}

export async function getTerms(): Promise<PublicStaticPage | null> {
  try {
    const res = await fetch(`${API_URL}/terms/`, {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Failed to load terms (${res.status})`);
    return res.json();
  } catch (e) {
    console.warn('[terms] Falling back to empty content:', e);
    return null;
  }
}
