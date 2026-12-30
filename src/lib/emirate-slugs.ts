export const EMIRATE_SLUGS = [
  'abu-dhabi',
  'dubai',
  'sharjah',
  'ajman',
  'umm-al-quwain',
  'ras-al-khaimah',
  'fujairah',
] as const;

export type EmirateSlug = (typeof EMIRATE_SLUGS)[number];

function normalizeName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/[ةه]/g, 'ه')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ');
}

const NAME_TO_SLUG: Record<string, EmirateSlug> = {
  'abu dhabi': 'abu-dhabi',
  'abudhabi': 'abu-dhabi',
  'أبوظبي': 'abu-dhabi',
  'ابوظبي': 'abu-dhabi',
  'أبو ظبي': 'abu-dhabi',
  'ابو ظبي': 'abu-dhabi',
  'dubai': 'dubai',
  'دبي': 'dubai',
  'sharjah': 'sharjah',
  'الشارقة': 'sharjah',
  'ajman': 'ajman',
  'عجمان': 'ajman',
  'umm al quwain': 'umm-al-quwain',
  'ummalquwain': 'umm-al-quwain',
  'أم القيوين': 'umm-al-quwain',
  'ام القيوين': 'umm-al-quwain',
  'ras al khaimah': 'ras-al-khaimah',
  'rasalkhaimah': 'ras-al-khaimah',
  'رأس الخيمة': 'ras-al-khaimah',
  'راس الخيمة': 'ras-al-khaimah',
  'fujairah': 'fujairah',
  'الفجيرة': 'fujairah',
};

const NORMALIZED_NAME_TO_SLUG: Record<string, EmirateSlug> = Object.fromEntries(
  Object.entries(NAME_TO_SLUG).map(([name, slug]) => [normalizeName(name), slug]),
);

export function emirateSlugFromName(name?: string | null): EmirateSlug | null {
  if (!name) return null;
  return NORMALIZED_NAME_TO_SLUG[normalizeName(name)] ?? null;
}

export function isEmirateSlug(value?: string | null): value is EmirateSlug {
  return Boolean(value && (EMIRATE_SLUGS as readonly string[]).includes(value));
}
