import { ClientSession, Types } from "mongoose";

import { Interaction, User } from "@/database";

export const REPUTATION = {
  POST: 5,
  UPVOTE_RECEIVED: 10,
  DOWNVOTE_RECEIVED: -2,
};

interface InteractionParams {
  user: string;
  action: "view" | "post" | "upvote" | "downvote" | "bookmark";
  actionId: string | Types.ObjectId;
  actionType: "question" | "answer";
}

// This file has no "use server" on purpose: exports of such files can be called
// by anyone from the browser, and reputation must not be open to that.

// Keeps one entry per user, action and target, and moves it to the front when
// it happens again. The recommended questions are based on these entries.
export async function recordInteraction(
  params: InteractionParams,
  session?: ClientSession
) {
  await Interaction.updateOne(
    params,
    { $set: { updatedAt: new Date() } },
    { upsert: true, session }
  );
}

export async function changeReputation(
  userId: string,
  points: number,
  session: ClientSession
) {
  if (points === 0) return;

  await User.updateOne(
    { _id: userId },
    { $inc: { reputation: points } },
    { session }
  );
}
