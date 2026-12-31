import type { NextAuthConfig } from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";

// Shared by the middleware, which runs on the Edge runtime. Anything that needs
// the database (mongoose, bcrypt) belongs in auth.ts instead.
export default {
  providers: [GitHub, Google],
  pages: { signIn: "/sign-in" },
  callbacks: {
    session({ session, token }) {
      session.user.id = token.sub as string;
      return session;
    },
  },
} satisfies NextAuthConfig;
