import { absoluteUrl, siteConfig, sitePage, type SitePageId } from '@/config/site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

export const pageTitle = (id: SitePageId) => {
  const page = sitePage(id);
  return page.fullTitle ?? `${page.title} | ${siteConfig.name}`;
};

// 화면에 보이는 FAQ(<details><summary>질문</summary>답</details>)를 그대로 FAQPage로 옮긴다. 화면에 없는 문답은 넣지 않는다.
function faqEntries(body: string) {
  return [...body.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(m => ({
    '@type': 'Question',
    name: plain(m[1]),
    acceptedAnswer: { '@type': 'Answer', text: plain(m[2]) },
  }));
}

export function pageJsonLd(id: SitePageId, body: string) {
  const page = sitePage(id);
  const url = absoluteUrl(page.path);
  const organizationId = absoluteUrl('/#organization');
  const websiteId = absoluteUrl('/#website');
  const graph: object[] = [
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: siteConfig.name,
      alternateName: siteConfig.altName,
      legalName: siteConfig.legalName,
      url: siteConfig.url,
      logo: absoluteUrl(siteConfig.logo),
      telephone: siteConfig.phone.international,
      email: siteConfig.email,
      taxID: siteConfig.registrationNumber,
      address: {
        '@type': 'PostalAddress',
        streetAddress: siteConfig.address.street,
        addressLocality: siteConfig.address.locality,
        addressRegion: siteConfig.address.region,
        addressCountry: siteConfig.address.country,
      },
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      name: siteConfig.name,
      alternateName: siteConfig.altName,
      url: siteConfig.url,
      inLanguage: 'ko',
      publisher: { '@id': organizationId },
    },
    {
      '@type': page.schemaType,
      '@id': `${url}#webpage`,
      url,
      name: pageTitle(id),
      description: page.description,
      inLanguage: 'ko',
      isPartOf: { '@id': websiteId },
      about: { '@id': organizationId },
    },
  ];
  const faq = faqEntries(body);
  if (faq.length >= 2) graph.push({ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faq });
  return { '@context': 'https://schema.org', '@graph': graph };
}

// 새 9개 페이지의 메타 태그는 모두 이 함수 하나로 만든다(제목·설명·canonical·OG·JSON-LD·소유확인·robots).
export function buildHead(id: SitePageId, body: string) {
  const page = sitePage(id);
  const title = esc(pageTitle(id));
  const description = esc(page.description);
  const url = absoluteUrl(page.path);
  const image = absoluteUrl(siteConfig.defaultOgImage.url);
  const jsonLd = JSON.stringify(pageJsonLd(id, body)).replace(/</g, '\\u003c');
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<link rel="canonical" href="${url}">`,
    siteConfig.noindex ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">',
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${esc(siteConfig.defaultOgImage.alt)}">`,
    `<meta property="og:site_name" content="${esc(siteConfig.name)}">`,
    '<meta property="og:locale" content="ko_KR">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
    `<meta name="twitter:image" content="${image}">`,
    `<meta name="google-site-verification" content="${siteConfig.verification.google}">`,
    `<meta name="naver-site-verification" content="${siteConfig.verification.naver}">`,
    `<script type="application/ld+json">${jsonLd}</script>`,
    '<link rel="icon" href="/favicon.ico" sizes="48x48">',
    '<link rel="icon" type="image/png" sizes="192x192" href="/icon.png">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
  ].join('\n');
}
