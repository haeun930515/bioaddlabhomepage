import { MetadataRoute } from 'next';

import { siteConfig, sitePage, type SitePageId } from '@/config/site';
import { FAQ_MODIFIED, faqPath, getFaqs } from '@/lib/faq';

// 리뉴얼 9개 페이지는 siteConfig.noindex 인 동안 사이트맵에 넣지 않는다(noindex 페이지는 사이트맵에서 뺀다)
const sitePriority: Record<SitePageId, number> = {
  index: 1.0,
  about: 0.8,
  hospital: 0.9,
  advertising: 0.9,
  ai: 0.9,
  'ai-vision': 0.8,
  works: 0.8,
  websites: 0.8,
  contact: 0.7,
};
const siteRoutes = siteConfig.noindex
  ? []
  : (Object.keys(sitePriority) as SitePageId[]).map(id => ({
      path: sitePage(id).path || '/',
      lastModified: new Date(),
      changeFrequency: (id === 'index' ? 'weekly' : 'monthly') as 'weekly' | 'monthly',
      priority: sitePriority[id],
    }));

const routes = [
  ...siteRoutes,
  {
    path: '/faq',
    lastModified: new Date(FAQ_MODIFIED),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  },
  ...getFaqs().map(item => ({
    path: faqPath(item),
    lastModified: new Date(FAQ_MODIFIED),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.bioaddlab.com';
  
  return routes.map(route => ({
    url: `${baseUrl}${route.path}`,
    lastModified: route.lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
