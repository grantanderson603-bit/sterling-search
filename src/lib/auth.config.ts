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
      if (pathname === '/login') {
        // Already signed in? Skip the login screen.
        if (signedIn) return Response.redirect(new URL('/', request.nextUrl));
        return true;
      }
      // Everything else needs a session; NextAuth redirects to /login?callbackUrl=…
      return signedIn;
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
