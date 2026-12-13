import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ITEM_LIST_FIELDS } from '@/lib/items';

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const userId = (session.user as { id: string }).id;
  const url = new URL(req.url);
  const q = url.searchParams.get('q')?.trim().slice(0, 200) || '';
  if (!q) return NextResponse.json({ items: [], topics: [] });

  // Tags are matched exactly, so try the query as typed plus lower/upper-case forms.
  const tagForms = Array.from(new Set([q, q.toLowerCase(), q.toUpperCase()]));

  const [items, topics] = await Promise.all([
    prisma.savedItem.findMany({
      where: {
        userId,
        archivedAt: null,
        OR: [
          { title:       { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { contentText: { contains: q, mode: 'insensitive' } },
          { source:      { contains: q, mode: 'insensitive' } },
          { tags:        { hasSome: tagForms } },
        ],
      },
      take: 50,
      orderBy: { savedAt: 'desc' },
      select: ITEM_LIST_FIELDS,
    }),
    prisma.topic.findMany({
      where: {
        userId,
        OR: [
          { name:   { contains: q, mode: 'insensitive' } },
          { parent: { contains: q, mode: 'insensitive' } },
        ],
      },
      orderBy: { count: 'desc' },
    }),
  ]);

  // Log the query for analytics; never let this break the search itself.
  await prisma.searchQuery
    .create({ data: { userId, query: q, resultCount: items.length + topics.length } })
    .catch(() => {});

  return NextResponse.json({ items, topics });
}
