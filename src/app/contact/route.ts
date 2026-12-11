import page from '@/site/pages/contact';
import { sitePageResponse } from '@/site/document';

export const dynamic = 'force-static';

export function GET() {
  return sitePageResponse(page);
}
