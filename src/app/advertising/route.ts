import page from '@/site/pages/advertising';
import { sitePageResponse } from '@/site/document';

export const dynamic = 'force-static';

export function GET() {
  return sitePageResponse(page);
}
