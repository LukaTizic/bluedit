import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

import authConfig from "./auth.config";
import { Account, User } from "./database";
import logger from "./lib/logger";
import dbConnect from "./lib/mongoose";
import { syncOAuthUser } from "./lib/oauth";
import { SignInSchema } from "./lib/validations";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  session: { strategy: "jwt" },
  providers: [
    ...authConfig.providers,
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const parsed = SignInSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        await dbConnect();

        const account = await Account.findOne({
          provider: "credentials",
          providerAccountId: email,
        });
        if (!account?.password) return null;

        const isValid = await bcrypt.compare(password, account.password);
        if (!isValid) return null;

        const user = await User.findById(account.userId);
        if (!user) return null;

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, account, trigger }) {
      if (account?.type === "credentials") {
        token.sub = user.id;
      } else if (account) {
        await dbConnect();

        const existingAccount = await Account.findOne({
          provider: account.provider,
          providerAccountId: account.providerAccountId,
        });

        if (existingAccount) token.sub = existingAccount.userId.toString();
      }

      // Called by the client after the profile was edited.
      if (trigger === "update" && token.sub) {
        await dbConnect();

        const updatedUser = await User.findById(token.sub);
        if (updatedUser) {
          token.name = updatedUser.name;
          token.picture = updatedUser.image;
        }
      }

      return token;
    },
    async signIn({ user, profile, account }) {
      if (account?.type === "credentials") return true;
      if (!account || !user.email) return false;

      try {
        await syncOAuthUser({
          provider: account.provider as "github" | "google",
          providerAccountId: account.providerAccountId,
          user: {
            name: user.name || user.email.split("@")[0],
            email: user.email,
            image: user.image || undefined,
            username:
              account.provider === "github"
                ? (profile?.login as string)
                : user.name || user.email.split("@")[0],
          },
        });

        return true;
      } catch (error) {
        logger.error({ err: error }, "OAuth sign-in failed");
        return false;
      }
    },
  },
});
