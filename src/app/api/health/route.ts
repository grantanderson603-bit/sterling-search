import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// Public health check: reports whether the app can reach its database.
// Returns no connection details.
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ db: 'ok' });
  } catch (err) {
    console.error('[health] database check failed', err);
    return NextResponse.json({ db: 'error' }, { status: 503 });
  }
}
