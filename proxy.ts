import { NextResponse, type NextRequest } from 'next/server';
import { CASE_IDS } from '@/lib/content/ids';
import { decodeShare } from '@/lib/scoring/share';

/**
 * A share page streams its content, so by the time it knows a link is bad the 200 status is
 * already sent. Bad share links are caught here first and sent to the real 404.
 */
export function proxy(request: NextRequest) {
  const [, , caseId, code] = request.nextUrl.pathname.split('/');
  if ((CASE_IDS as readonly string[]).includes(caseId) && decodeShare(code ?? '')) return NextResponse.next();
  return NextResponse.rewrite(new URL('/_share-not-found', request.url));
}

export const config = { matcher: '/share/:caseId/:code' };
