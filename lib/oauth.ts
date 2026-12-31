import { ClientSession } from "mongoose";
import slugify from "slugify";

import { Account, User } from "@/database";

import dbConnect from "./mongoose";
import { inTransaction } from "./transaction";
import { SignInWithOAuthSchema } from "./validations";

const getAvailableUsername = async (name: string, session: ClientSession) => {
  const slug = slugify(name, { lower: true, strict: true, trim: true });
  const base = slug.length >= 3 ? slug : `user-${slug || "new"}`;

  let username = base;
  while (await User.exists({ username }).session(session)) {
    username = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }

  return username;
};

// Creates the user and account on the first OAuth sign-in. Later sign-ins keep
// the profile as the user edited it.
export async function syncOAuthUser(params: SignInWithOAuthParams) {
  const { provider, providerAccountId, user } =
    SignInWithOAuthSchema.parse(params);

  await dbConnect();

  await inTransaction(async (session) => {
    const existingAccount = await Account.findOne({
      provider,
      providerAccountId,
    }).session(session);
    if (existingAccount) return;

    let existingUser = await User.findOne({ email: user.email }).session(
      session
    );

    if (!existingUser) {
      const username = await getAvailableUsername(user.username, session);

      [existingUser] = await User.create([{ ...user, username }], { session });
    } else if (!existingUser.image && user.image) {
      existingUser.image = user.image;
      await existingUser.save({ session });
    }

    await Account.create(
      [
        {
          userId: existingUser._id,
          name: user.name,
          image: user.image,
          provider,
          providerAccountId,
        },
      ],
      { session }
    );
  });
}
