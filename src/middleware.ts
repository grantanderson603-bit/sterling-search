import NextAuth from 'next-auth';
import { authConfig } from '@/lib/auth.config';

// Require a signed-in session for every app page. API routes check auth themselves
// (they return 401 JSON instead of redirecting), so they are excluded here.
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico|woff2?)$).*)'],
};
