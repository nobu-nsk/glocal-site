// 構造化データ（JSON-LD）の生成。検索エンジンとAIアシスタントが、
// 会社・施設の事実（名称・所在地・定員・チェックイン時刻・FAQ）を誤りなく読み取れるようにする。
import { SOCIAL } from '../consts';

export const SITE = 'https://www.glocal-commune.com';
export const ORG_ID = `${SITE}/#organization`;
export type Lang = 'ja' | 'en' | 'zh';

export const langPrefix = (lang: string) => (lang === 'ja' ? '' : `/${lang}`);
export const hreflangOf = (lang: string) => (lang === 'zh' ? 'zh-Hant' : lang);
const abs = (path: string) => (path.startsWith('http') ? path : SITE + path);
const strip = (html: string) => html.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '');

export function orgJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: '合同会社グローカルコミューン',
    alternateName: ['Glocal Commune LLC', 'グローカルコミューン', 'Glocal Commune'],
    url: `${SITE}/`,
    description:
      '山梨県甲府市の合同会社。一棟貸しの宿泊施設（富士河口湖・春日居温泉・甲斐）の運営、賃貸・住まい、多文化共生、産業衛生の4事業に取り組む。',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'JP',
      addressRegion: '山梨県',
      addressLocality: '甲府市',
      streetAddress: '湯村1-1-16',
    },
    areaServed: '山梨県',
    sameAs: [SOCIAL.instagram.url],
  };
}

export function websiteJsonLd(lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    url: `${SITE}/`,
    name: lang === 'ja' ? '合同会社グローカルコミューン' : 'Glocal Commune',
    inLanguage: ['ja', 'en', 'zh-Hant'],
    publisher: { '@id': ORG_ID },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

export function faqJsonLd(faq: { q: string; a: string }[]) {
  if (!faq?.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

// '〒401-0305 山梨県南都留郡富士河口湖町大石887-1' → PostalAddress
function postalAddress(address: string) {
  const m = address.match(/^(?:〒\s*(\d{3}-\d{4})\s*)?(.+?[都道府県])(.+)$/);
  if (!m) return { '@type': 'PostalAddress', addressCountry: 'JP', streetAddress: address };
  return {
    '@type': 'PostalAddress',
    addressCountry: 'JP',
    ...(m[1] ? { postalCode: m[1] } : {}),
    addressRegion: m[2],
    streetAddress: m[3],
  };
}

// 宿泊施設ページ用。d=物件データ、loc=その言語の表示テキスト（title/summary/amenities）。
// 賃貸物件（入居者がいる）には使わない：住所を機械可読で出さないため。
export function lodgingJsonLd(d: any, loc: { title: string; description: string; amenities: string[] }, lang: Lang, slug: string) {
  const url = `${SITE}${langPrefix(lang)}/properties/${slug}/`;
  const f = d.facts || {};
  const images = [d.hero.image, d.cardImage, ...d.gallery.slice(0, 4).map((g: any) => g.image)]
    .filter((v: string, i: number, a: string[]) => v && a.indexOf(v) === i)
    .map(abs);
  const out: any = {
    '@context': 'https://schema.org',
    // VacationRental は Google の必須項目（写真8枚以上・緯度経度など）が多く警告が出やすいため、LodgingBusiness に留める。
    '@type': 'LodgingBusiness',
    '@id': `${SITE}/properties/${slug}/#lodging`,
    name: loc.title,
    ...(d.nameEn && d.nameEn !== loc.title ? { alternateName: d.nameEn } : {}),
    description: strip(loc.description),
    url,
    image: images,
    inLanguage: hreflangOf(lang),
    parentOrganization: { '@id': ORG_ID },
  };
  if (d.location.address) out.address = postalAddress(d.location.address);
  if (f.geo) out.geo = { '@type': 'GeoCoordinates', latitude: f.geo.lat, longitude: f.geo.lng };
  if (f.checkin) out.checkinTime = f.checkin;
  if (f.checkout) out.checkoutTime = f.checkout;
  if (typeof f.petsAllowed === 'boolean') out.petsAllowed = f.petsAllowed;
  if (f.bedrooms) out.numberOfRooms = f.bedrooms;
  if (f.maxGuests || f.bedrooms) {
    out.containsPlace = {
      '@type': 'Accommodation',
      additionalType: 'EntirePlace',
      ...(f.bedrooms ? { numberOfBedrooms: f.bedrooms } : {}),
      ...(f.maxGuests ? { occupancy: { '@type': 'QuantitativeValue', maxValue: f.maxGuests, unitText: 'guests' } } : {}),
    };
  }
  if (loc.amenities?.length) {
    out.amenityFeature = loc.amenities.map((name) => ({ '@type': 'LocationFeatureSpecification', name, value: true }));
  }
  const license = d.info.find((i: any) => /許可番号|届出番号/.test(i.label));
  if (license) out.identifier = { '@type': 'PropertyValue', name: license.label, value: license.value };
  return out;
}
