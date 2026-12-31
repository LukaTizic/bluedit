"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

import ROUTES from "@/constants/routes";
import { Answer, Question, Vote } from "@/database";

import action from "../handlers/action";
import handleError from "../handlers/error";
import { NotFoundError } from "../http-errors";
import {
  changeReputation,
  recordInteraction,
  REPUTATION,
} from "../interactions";
import { CreateVoteSchema, HasVotedSchema } from "../validations";

export async function createVote(
  params: CreateVoteParams
): Promise<ActionResponse> {
  const validationResult = await action({
    params,
    schema: CreateVoteSchema,
    authorize: true,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { targetId, targetType, voteType } = validationResult.params!;
  const userId = validationResult.session!.user!.id!;

  try {
    let questionId = targetId;

    await mongoose.connection.transaction(async (session) => {
      const target =
        targetType === "question"
          ? await Question.findById(targetId).session(session)
          : await Answer.findById(targetId).session(session);

      if (!target) {
        throw new NotFoundError(
          targetType === "question" ? "Question" : "Answer"
        );
      }

      if (targetType === "answer") questionId = target.question.toString();

      const vote = {
        author: userId,
        actionId: targetId,
        actionType: targetType,
      };
      const existingVote = await Vote.findOne(vote).session(session);
      const previous = existingVote?.voteType as
        CreateVoteParams["voteType"] | undefined;

      // Voting the same way twice takes the vote back.
      const current = previous === voteType ? undefined : voteType;

      if (existingVote) {
        await Vote.deleteOne({ _id: existingVote._id }, { session });
      }
      if (current) {
        await Vote.create([{ ...vote, voteType: current }], { session });
        await recordInteraction(
          {
            user: userId,
            action: current,
            actionId: targetId,
            actionType: targetType,
          },
          session
        );
      }

      const change = (type: CreateVoteParams["voteType"]) =>
        Number(current === type) - Number(previous === type);

      target.upvotes += change("upvote");
      target.downvotes += change("downvote");
      await target.save({ session });

      const authorId = target.author.toString();

      // Votes on your own posts don't earn anything.
      if (authorId !== userId) {
        await changeReputation(
          authorId,
          change("upvote") * REPUTATION.UPVOTE_RECEIVED +
            change("downvote") * REPUTATION.DOWNVOTE_RECEIVED,
          session
        );
      }
    });

    revalidatePath(ROUTES.QUESTION(questionId));

    return { success: true };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function hasVoted(
  params: HasVotedParams
): Promise<ActionResponse<HasVotedResponse>> {
  const validationResult = await action({
    params,
    schema: HasVotedSchema,
    authorize: true,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { targetId, targetType } = validationResult.params!;
  const userId = validationResult.session?.user?.id;

  try {
    const vote = await Vote.findOne({
      author: userId,
      actionId: targetId,
      actionType: targetType,
    });

    return {
      success: true,
      data: {
        hasUpvoted: vote?.voteType === "upvote",
        hasDownvoted: vote?.voteType === "downvote",
      },
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}
