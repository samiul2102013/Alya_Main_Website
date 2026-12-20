import { getApiBaseUrl } from '@/lib/api/base-url';
export interface FooterLink {
  label: string;
  labelAr?: string;
  href: string;
}

export interface FooterContent {
  id: string;
  logoUrl?: string;
  brandText: string;
  brandTextAr: string;
  governmentLabel: string;
  governmentLabelAr: string;
  quickLinksHeading?: string;
  quickLinksHeadingAr?: string;
  resourceLinksHeading?: string;
  resourceLinksHeadingAr?: string;
  contactsHeading?: string;
  contactsHeadingAr?: string;
  phone: string;
  email: string;
  address: string;
  addressAr: string;
  quickLinks: FooterLink[];
  resourceLinks: FooterLink[];
  copyrightText?: string;
  copyrightTextAr?: string;
  builtForText?: string;
  builtForTextAr?: string;
  published: boolean;
  sectionVisibility?: Record<string, boolean>;
}

const API_URL =
  getApiBaseUrl();

export async function getFooterContent(): Promise<FooterContent | null> {
  try {
    const res = await fetch(`${API_URL}/footer`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as FooterContent;
  } catch (e) {
    console.warn('[footer] Failed to load footer content:', e);
    return null;
  }
}
