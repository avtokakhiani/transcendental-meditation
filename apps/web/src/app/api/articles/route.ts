import { articlePageNumber } from '@/lib/articles/pagination';
import { publicArticlePage } from '@/server/public-articles';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const page = articlePageNumber(new URL(request.url).searchParams.get('page') ?? undefined);
  const result = await publicArticlePage(page);
  return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
