import page from '@/site/pages/hospital';
import { sitePageResponse } from '@/site/document';

export const dynamic = 'force-static';

export function GET() {
  return sitePageResponse(page);
}
