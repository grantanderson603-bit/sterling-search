import type { NextAuthConfig } from 'next-auth';

// Edge-safe auth config (no Prisma, no bcrypt). Used by middleware to gate pages.
// The full config in ./auth.ts extends this with the database-backed provider.
export const authConfig = {
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  trustHost: true,
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const signedIn = !!auth?.user;
      // NextAuth rewrites request.nextUrl to NEXTAUTH_URL, so build redirects from the
      // Host header. That keeps preview deployments on their own domain.
      const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
      const proto = request.headers.get('x-forwarded-proto') ?? request.nextUrl.protocol.replace(':', '');
      const origin = host ? `${proto}://${host}` : request.nextUrl.origin;
      if (pathname === '/login' || pathname === '/signup') {
        // Already signed in? Skip the login screen.
        if (signedIn) return Response.redirect(new URL('/', origin));
        return true;
      }
      if (signedIn) return true;
      const login = new URL('/login', origin);
      login.searchParams.set('callbackUrl', pathname + request.nextUrl.search);
      return Response.redirect(login);
    },
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (token?.id && session.user) (session.user as { id?: string }).id = token.id as string;
      return session;
    },
  },
} satisfies NextAuthConfig;
