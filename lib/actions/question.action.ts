"use server";

import mongoose, { FilterQuery } from "mongoose";
import { revalidatePath } from "next/cache";

import { auth } from "@/auth";
import ROUTES from "@/constants/routes";
import { Answer, Collection, Interaction, Vote } from "@/database";
import Question, { IQuestionDoc } from "@/database/question.model";
import TagQuestion from "@/database/tag-question.model";
import Tag, { ITagDoc } from "@/database/tag.model";

import action from "../handlers/action";
import handleError from "../handlers/error";
import { inTransaction } from "../transaction";
import { ForbiddenError, NotFoundError } from "../http-errors";
import {
  changeReputation,
  recordInteraction,
  REPUTATION,
} from "../interactions";
import { escapeRegex } from "../utils";
import {
  AskQuestionSchema,
  DeleteQuestionSchema,
  EditQuestionSchema,
  GetQuestionSchema,
  IncrementViewsSchema,
  PaginatedSearchParamsSchema,
} from "../validations";

const uniqueTags = (tags: string[]) =>
  tags.filter(
    (tag, index) =>
      tags.findIndex((t) => t.toLowerCase() === tag.toLowerCase()) === index
  );

// Questions that share a tag with the ones the user recently viewed, voted on,
// saved or posted. Without any activity there is nothing to go by, so the empty
// filter leaves the list of popular questions.
async function getRecommendationFilter(
  userId?: string
): Promise<FilterQuery<typeof Question>> {
  if (!userId) return {};

  const interactions = await Interaction.find({
    user: userId,
    actionType: "question",
  })
    .sort({ updatedAt: -1 })
    .limit(50)
    .lean();

  const questionIds = interactions.map((interaction) => interaction.actionId);
  const tagIds = await Question.distinct("tags", { _id: { $in: questionIds } });

  if (tagIds.length === 0) return {};

  return {
    _id: { $nin: questionIds },
    author: { $ne: userId },
    tags: { $in: tagIds },
  };
}

export async function createQuestion(
  params: CreateQuestionParams
): Promise<ActionResponse<Question>> {
  const validationResult = await action({
    params,
    schema: AskQuestionSchema,
    authorize: true,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { title, content } = validationResult.params!;
  const tags = uniqueTags(validationResult.params!.tags);
  const userId = validationResult.session!.user!.id!;

  try {
    const question = await inTransaction(async (session) => {
      const [question] = await Question.create(
        [{ title, content, author: userId }],
        { session }
      );

      if (!question) {
        throw new Error("Failed to create question");
      }

      const tagIds: mongoose.Types.ObjectId[] = [];
      const tagQuestionDocuments = [];

      for (const tag of tags) {
        const existingTag = await Tag.findOneAndUpdate(
          { name: { $regex: new RegExp(`^${escapeRegex(tag)}$`, "i") } },
          { $setOnInsert: { name: tag }, $inc: { questions: 1 } },
          { upsert: true, new: true, session }
        );

        tagIds.push(existingTag._id);
        tagQuestionDocuments.push({
          tag: existingTag._id,
          question: question._id,
        });
      }

      await TagQuestion.insertMany(tagQuestionDocuments, { session });

      await Question.findByIdAndUpdate(
        question._id,
        { $push: { tags: { $each: tagIds } } },
        { session }
      );

      await recordInteraction(
        {
          user: userId,
          action: "post",
          actionId: question._id,
          actionType: "question",
        },
        session
      );
      await changeReputation(userId, REPUTATION.POST, session);

      return question;
    });

    revalidatePath(ROUTES.HOME);

    return { success: true, data: JSON.parse(JSON.stringify(question)) };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function editQuestion(
  params: EditQuestionParams
): Promise<ActionResponse<IQuestionDoc>> {
  const validationResult = await action({
    params,
    schema: EditQuestionSchema,
    authorize: true,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { title, content, questionId } = validationResult.params!;
  const tags = uniqueTags(validationResult.params!.tags);
  const userId = validationResult?.session?.user?.id;

  try {
    const question = await inTransaction(async (session) => {
      const question = await Question.findById(questionId)
        .populate("tags")
        .session(session);

      if (!question) {
        throw new NotFoundError("Question");
      }

      if (question.author.toString() !== userId) {
        throw new ForbiddenError("You can only edit your own questions.");
      }

      if (question.title !== title || question.content !== content) {
        question.title = title;
        question.content = content;
        await question.save({ session });
      }

      const tagsToAdd = tags.filter(
        (tag) =>
          !question.tags.some(
            (t: ITagDoc) => t.name.toLowerCase() === tag.toLowerCase()
          )
      );

      const tagsToRemove = question.tags.filter(
        (tag: ITagDoc) =>
          !tags.some((t) => t.toLowerCase() === tag.name.toLowerCase())
      );

      const newTagDocuments = [];

      if (tagsToAdd.length > 0) {
        for (const tag of tagsToAdd) {
          const existingTag = await Tag.findOneAndUpdate(
            { name: { $regex: `^${escapeRegex(tag)}$`, $options: "i" } },
            { $setOnInsert: { name: tag }, $inc: { questions: 1 } },
            { upsert: true, new: true, session }
          );

          if (existingTag) {
            newTagDocuments.push({
              tag: existingTag._id,
              question: questionId,
            });

            question.tags.push(existingTag._id);
          }
        }
      }

      if (tagsToRemove.length > 0) {
        const tagIdsToRemove = tagsToRemove.map((tag: ITagDoc) => tag._id);

        await Tag.updateMany(
          { _id: { $in: tagIdsToRemove } },
          { $inc: { questions: -1 } },
          { session }
        );

        await TagQuestion.deleteMany(
          { tag: { $in: tagIdsToRemove }, question: questionId },
          { session }
        );

        question.tags = question.tags.filter(
          (tag: mongoose.Types.ObjectId) =>
            !tagIdsToRemove.some((id: mongoose.Types.ObjectId) =>
              id.equals(tag._id)
            )
        );
      }

      if (newTagDocuments.length > 0) {
        await TagQuestion.insertMany(newTagDocuments, { session });
      }

      await question.save({ session });

      return question;
    });

    revalidatePath(ROUTES.QUESTION(questionId));

    return { success: true, data: JSON.parse(JSON.stringify(question)) };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function getQuestion(
  params: GetQuestionParams
): Promise<ActionResponse<Question>> {
  const validationResult = await action({
    params,
    schema: GetQuestionSchema,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { questionId } = validationResult.params!;

  try {
    const question = await Question.findById(questionId)
      .populate("tags")
      .populate("author", "_id name image isDemo");

    if (!question) {
      throw new NotFoundError("Question");
    }

    return { success: true, data: JSON.parse(JSON.stringify(question)) };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function getQuestions(
  params: PaginatedSearchParams
): Promise<ActionResponse<{ questions: Question[]; isNext: boolean }>> {
  const validationResult = await action({
    params,
    schema: PaginatedSearchParamsSchema,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { page = 1, pageSize = 10, query, filter } = validationResult.params!;
  const skip = (Number(page) - 1) * pageSize;
  const limit = Number(pageSize);

  const filterQuery: FilterQuery<typeof Question> = {};

  if (query) {
    filterQuery.$or = [
      { title: { $regex: new RegExp(escapeRegex(query), "i") } },
      { content: { $regex: new RegExp(escapeRegex(query), "i") } },
    ];
  }

  try {
    // The _id keeps the order stable between pages when values are equal.
    let sortCriteria: Record<string, 1 | -1> = { createdAt: -1, _id: -1 };

    switch (filter) {
      case "unanswered":
        filterQuery.answers = 0;
        break;
      case "popular":
        sortCriteria = { upvotes: -1, views: -1, _id: -1 };
        break;
      case "recommended": {
        const session = await auth();
        const recommendation = await getRecommendationFilter(session?.user?.id);

        Object.assign(filterQuery, recommendation);
        sortCriteria = { upvotes: -1, views: -1, _id: -1 };
        break;
      }
    }

    const totalQuestions = await Question.countDocuments(filterQuery);

    const questions = await Question.find(filterQuery)
      .populate("tags", "name")
      .populate("author", "name image isDemo")
      .lean()
      .sort(sortCriteria)
      .skip(skip)
      .limit(limit);

    const isNext = totalQuestions > skip + questions.length;

    return {
      success: true,
      data: { questions: JSON.parse(JSON.stringify(questions)), isNext },
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function incrementViews(
  params: IncrementViewsParams
): Promise<ActionResponse<{ views: number }>> {
  const validationResult = await action({
    params,
    schema: IncrementViewsSchema,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { questionId } = validationResult.params!;

  try {
    const question = await Question.findByIdAndUpdate(
      questionId,
      { $inc: { views: 1 } },
      { new: true, timestamps: false }
    );

    if (!question) {
      throw new NotFoundError("Question");
    }

    return {
      success: true,
      data: { views: question.views },
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function getHotQuestions(): Promise<ActionResponse<Question[]>> {
  const validationResult = await action({});

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  try {
    const questions = await Question.find()
      .select("_id title")
      .sort({ views: -1, upvotes: -1, _id: -1 })
      .limit(5)
      .lean();

    return { success: true, data: JSON.parse(JSON.stringify(questions)) };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function deleteQuestion(
  params: DeleteQuestionParams
): Promise<ActionResponse> {
  const validationResult = await action({
    params,
    schema: DeleteQuestionSchema,
    authorize: true,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { questionId } = validationResult.params!;
  const userId = validationResult.session!.user!.id!;

  try {
    await inTransaction(async (session) => {
      const question = await Question.findById(questionId).session(session);

      if (!question) throw new NotFoundError("Question");
      if (question.author.toString() !== userId) {
        throw new ForbiddenError("You can only delete your own questions.");
      }

      const answers = await Answer.find({ question: questionId })
        .select("_id author")
        .session(session);
      const targetIds = [question._id, ...answers.map(({ _id }) => _id)];

      await Collection.deleteMany({ question: questionId }, { session });
      await TagQuestion.deleteMany({ question: questionId }, { session });
      await Tag.updateMany(
        { _id: { $in: question.tags } },
        { $inc: { questions: -1 } },
        { session }
      );
      await Vote.deleteMany({ actionId: { $in: targetIds } }, { session });
      await Interaction.deleteMany(
        { actionId: { $in: targetIds } },
        { session }
      );
      await Answer.deleteMany({ question: questionId }, { session });
      await Question.deleteOne({ _id: questionId }, { session });

      // Only the author loses the points. The answers were real contributions.
      await changeReputation(userId, -REPUTATION.POST, session);
    });

    revalidatePath(ROUTES.HOME);
    revalidatePath(ROUTES.PROFILE(userId));

    return { success: true };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}
