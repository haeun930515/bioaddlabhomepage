import type { SitePageId } from '@/config/site';

import { buildHead } from './head';

export type SitePageSource = {
  id: SitePageId;
  head: string;
  bodyAttrs: string;
  body: string;
};

// 운영 사이트와 같은 GA4 추적(루트 layout의 googleAnalytics.tsx와 같은 내용). 측정 ID가 없으면 넣지 않는다.
function analytics() {
  const id = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS;
  if (!id || !/^[\w-]+$/.test(id)) return '';
  return [
    `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>`,
    `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');</script>`,
  ].join('\n');
}

// 새 9개 페이지는 승인된 시안의 문서를 그대로 내보낸다(React가 다시 그리지 않는다).
// 시안의 스크립트가 <head>에서 먼저 돌아야 하고(페이지 이동 연출·인트로), 본문 요소가 <body> 바로 아래에 있어야
// 3D·스크롤 장면과 펼친 메뉴가 시안과 똑같이 동작하기 때문이다. 메타 태그만 이 저장소의 값으로 새로 만든다.
export function renderDocument(page: SitePageSource) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script>document.documentElement.classList.add('js')</script>
${buildHead(page.id, page.body)}
${page.head}
</head>
<body${page.bodyAttrs}>
${page.body}
${analytics()}
</body>
</html>
`;
}

export function sitePageResponse(page: SitePageSource) {
  return new Response(renderDocument(page), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
