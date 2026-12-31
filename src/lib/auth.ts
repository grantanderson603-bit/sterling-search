import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';
import { authConfig } from './auth.config';

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email:    { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await prisma.user.findUnique({ where: { email: String(credentials.email).trim().toLowerCase() } });
        // Log only the reason, never the email or password, so failed sign-ins can be told apart.
        if (!user) { console.warn('[auth] sign-in refused: no account with that email'); return null; }
        if (!user.passwordHash) { console.warn('[auth] sign-in refused: account has no password'); return null; }
        const ok = await bcrypt.compare(String(credentials.password), user.passwordHash);
        if (!ok) { console.warn('[auth] sign-in refused: password does not match'); return null; }
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
});
