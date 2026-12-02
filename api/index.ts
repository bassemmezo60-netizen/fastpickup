import type { IncomingMessage, ServerResponse } from 'node:http';
import { ensureBackendInitialized, getApiApp } from '../server/app.ts';

function normalizeVercelApiUrl(rawUrl: string | undefined): string {
  const input = rawUrl || '/api';
  const parsed = new URL(input, 'http://localhost');
  const rewrittenSubpath = parsed.searchParams.get('__fp_route');
  parsed.searchParams.delete('__fp_route');

  let pathname = parsed.pathname || '/api';
  if (rewrittenSubpath !== null && (pathname === '/api/index' || pathname === '/api' || !pathname.startsWith('/api/'))) {
    const cleanSub = rewrittenSubpath.replace(/^\/+/, '');
    pathname = cleanSub ? `/api/${cleanSub}` : '/api';
  } else if (pathname === '/api/index') {
    pathname = '/api';
  }

  const qs = parsed.searchParams.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  req.url = normalizeVercelApiUrl(req.url);
  await ensureBackendInitialized();
  const app = getApiApp();
  app(req as unknown as Parameters<typeof app>[0], res as unknown as Parameters<typeof app>[1]);
}
