"use server";

import { revalidatePath } from "next/cache";
import mongoose, { PipelineStage } from "mongoose";

import ROUTES from "@/constants/routes";
import { Collection, Question } from "@/database";

import action from "../handlers/action";
import handleError from "../handlers/error";
import { NotFoundError } from "../http-errors";
import { recordInteraction } from "../interactions";
import { escapeRegex } from "../utils";
import {
  CollectionBaseSchema,
  PaginatedSearchParamsSchema,
} from "../validations";

export async function toggleSaveQuestion(
  params: CollectionBaseParams
): Promise<ActionResponse<{ saved: boolean }>> {
  const validationResult = await action({
    params,
    schema: CollectionBaseSchema,
    authorize: true,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { questionId } = validationResult.params!;
  const userId = validationResult.session!.user!.id!;

  try {
    const question = await Question.findById(questionId);
    if (!question) throw new NotFoundError("Question");

    const collection = await Collection.findOne({
      question: questionId,
      author: userId,
    });

    if (collection) {
      await Collection.findByIdAndDelete(collection._id);
      revalidatePath(ROUTES.QUESTION(questionId));

      return {
        success: true,
        data: {
          saved: false,
        },
      };
    }

    await Collection.create({
      question: questionId,
      author: userId,
    });

    await recordInteraction({
      user: userId,
      action: "bookmark",
      actionId: questionId,
      actionType: "question",
    });

    revalidatePath(ROUTES.QUESTION(questionId));

    return {
      success: true,
      data: {
        saved: true,
      },
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function hasSavedQuestion(
  params: CollectionBaseParams
): Promise<ActionResponse<{ saved: boolean }>> {
  const validationResult = await action({
    params,
    schema: CollectionBaseSchema,
    authorize: true,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { questionId } = validationResult.params!;
  const userId = validationResult.session!.user!.id!;

  try {
    const collection = await Collection.findOne({
      question: questionId,
      author: userId,
    });

    return {
      success: true,
      data: {
        saved: !!collection,
      },
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function getSavedQuestions(
  params: PaginatedSearchParams
): Promise<ActionResponse<{ collection: Collection[]; isNext: boolean }>> {
  const validationResult = await action({
    params,
    schema: PaginatedSearchParamsSchema,
    authorize: true,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const userId = validationResult.session!.user!.id!;
  const { page = 1, pageSize = 10, query, filter } = validationResult.params!;
  const skip = (page - 1) * pageSize;

  // The search and most sort options use fields of the question, so the saved
  // entries are joined with their question first.
  const pipeline: PipelineStage[] = [
    { $match: { author: new mongoose.Types.ObjectId(userId) } },
    {
      $lookup: {
        from: Question.collection.name,
        localField: "question",
        foreignField: "_id",
        as: "question",
      },
    },
    { $unwind: "$question" },
  ];

  if (query) {
    const search = { $regex: escapeRegex(query), $options: "i" };

    pipeline.push({
      $match: {
        $or: [{ "question.title": search }, { "question.content": search }],
      },
    });
  }

  const sortOptions: Record<string, Record<string, 1 | -1>> = {
    mostrecent: { "question.createdAt": -1 },
    oldest: { "question.createdAt": 1 },
    mostvoted: { "question.upvotes": -1 },
    mostviewed: { "question.views": -1 },
    mostanswered: { "question.answers": -1 },
  };
  // Without a filter, the question saved last comes first.
  const sortCriteria = sortOptions[filter || ""] || { createdAt: -1 };

  try {
    const collection = await Collection.aggregate([
      ...pipeline,
      { $sort: { ...sortCriteria, _id: -1 } },
      { $skip: skip },
      // One more than needed shows whether there is a next page.
      { $limit: pageSize + 1 },
    ]);

    const isNext = collection.length > pageSize;
    const items = collection.slice(0, pageSize);

    await Question.populate(items, [
      { path: "question.tags", model: "Tag", select: "_id name" },
      {
        path: "question.author",
        model: "User",
        select: "_id name image isDemo",
      },
    ]);

    return {
      success: true,
      data: { collection: JSON.parse(JSON.stringify(items)), isNext },
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}
