"use server";

import { FilterQuery, PipelineStage, Types } from "mongoose";
import { revalidatePath } from "next/cache";

import ROUTES from "@/constants/routes";
import { Answer, Question, Tag, User } from "@/database";

import action from "../handlers/action";
import handleError from "../handlers/error";
import { NotFoundError, RequestError } from "../http-errors";
import { assignBadges, escapeRegex } from "../utils";
import {
  GetUserItemsSchema,
  GetUserSchema,
  PaginatedSearchParamsSchema,
  ProfileSchema,
} from "../validations";

// Emails are private, so they never leave the server.
const PUBLIC_FIELDS = "-email";

export async function getUsers(
  params: PaginatedSearchParams
): Promise<ActionResponse<{ users: User[]; isNext: boolean }>> {
  const validationResult = await action({
    params,
    schema: PaginatedSearchParamsSchema,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { page = 1, pageSize = 10, query, filter } = validationResult.params!;
  const skip = (page - 1) * pageSize;

  const filterQuery: FilterQuery<typeof User> = {};

  if (query) {
    const search = { $regex: escapeRegex(query), $options: "i" };

    filterQuery.$or = [{ name: search }, { username: search }];
  }

  let sortCriteria: Record<string, 1 | -1> = { createdAt: -1, _id: -1 };

  if (filter === "oldest") sortCriteria = { createdAt: 1, _id: 1 };
  if (filter === "popular") sortCriteria = { reputation: -1, _id: -1 };

  try {
    const totalUsers = await User.countDocuments(filterQuery);

    const users = await User.find(filterQuery)
      .select(PUBLIC_FIELDS)
      .sort(sortCriteria)
      .skip(skip)
      .limit(pageSize);

    return {
      success: true,
      data: {
        users: JSON.parse(JSON.stringify(users)),
        isNext: totalUsers > skip + users.length,
      },
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function getUser(
  params: GetUserParams
): Promise<ActionResponse<User>> {
  const validationResult = await action({ params, schema: GetUserSchema });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  try {
    const user = await User.findById(validationResult.params!.userId).select(
      PUBLIC_FIELDS
    );

    if (!user) throw new NotFoundError("User");

    return { success: true, data: JSON.parse(JSON.stringify(user)) };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function getUserStats(
  params: GetUserParams
): Promise<ActionResponse<UserStats>> {
  const validationResult = await action({ params, schema: GetUserSchema });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  try {
    const author = new Types.ObjectId(validationResult.params!.userId);
    const summary = (views: boolean): PipelineStage[] => [
      { $match: { author } },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          upvotes: { $sum: "$upvotes" },
          ...(views && { views: { $sum: "$views" } }),
        },
      },
    ];

    const [[questions], [answers]] = await Promise.all([
      Question.aggregate(summary(true)),
      Answer.aggregate(summary(false)),
    ]);

    return {
      success: true,
      data: {
        totalQuestions: questions?.count || 0,
        totalAnswers: answers?.count || 0,
        badges: assignBadges({
          QUESTION_COUNT: questions?.count || 0,
          ANSWER_COUNT: answers?.count || 0,
          QUESTION_UPVOTES: questions?.upvotes || 0,
          ANSWER_UPVOTES: answers?.upvotes || 0,
          TOTAL_VIEWS: questions?.views || 0,
        }),
      },
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function getUserQuestions(
  params: GetUserItemsParams
): Promise<ActionResponse<{ questions: Question[]; isNext: boolean }>> {
  const validationResult = await action({ params, schema: GetUserItemsSchema });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { userId, page = 1, pageSize = 10 } = validationResult.params!;
  const skip = (page - 1) * pageSize;

  try {
    const total = await Question.countDocuments({ author: userId });

    const questions = await Question.find({ author: userId })
      .populate("tags", "name")
      .populate("author", "name image isDemo")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(pageSize);

    return {
      success: true,
      data: {
        questions: JSON.parse(JSON.stringify(questions)),
        isNext: total > skip + questions.length,
      },
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function getUserAnswers(
  params: GetUserItemsParams
): Promise<ActionResponse<{ answers: Answer[]; isNext: boolean }>> {
  const validationResult = await action({ params, schema: GetUserItemsSchema });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { userId, page = 1, pageSize = 10 } = validationResult.params!;
  const skip = (page - 1) * pageSize;

  try {
    const total = await Answer.countDocuments({ author: userId });

    const answers = await Answer.find({ author: userId })
      .populate("author", "_id name image isDemo")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(pageSize);

    return {
      success: true,
      data: {
        answers: JSON.parse(JSON.stringify(answers)),
        isNext: total > skip + answers.length,
      },
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function getUserTopTags(
  params: GetUserParams
): Promise<ActionResponse<Tag[]>> {
  const validationResult = await action({ params, schema: GetUserSchema });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  try {
    const tags = await Question.aggregate([
      {
        $match: { author: new Types.ObjectId(validationResult.params!.userId) },
      },
      { $unwind: "$tags" },
      { $group: { _id: "$tags", questions: { $sum: 1 } } },
      {
        $lookup: {
          from: Tag.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "tag",
        },
      },
      { $unwind: "$tag" },
      { $project: { _id: 1, questions: 1, name: "$tag.name" } },
      { $sort: { questions: -1, name: 1 } },
      { $limit: 10 },
    ]);

    return { success: true, data: JSON.parse(JSON.stringify(tags)) };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function updateUser(
  params: UpdateUserParams
): Promise<ActionResponse<User>> {
  const validationResult = await action({
    params,
    schema: ProfileSchema,
    authorize: true,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const userId = validationResult.session!.user!.id!;
  const { name, username, portfolio, location, bio } = validationResult.params!;

  try {
    const isTaken = await User.exists({ username, _id: { $ne: userId } });
    if (isTaken) throw new RequestError(409, "Username already exists");

    const user = await User.findByIdAndUpdate(
      userId,
      { name, username, portfolio, location, bio },
      { new: true, runValidators: true }
    ).select(PUBLIC_FIELDS);

    if (!user) throw new NotFoundError("User");

    revalidatePath(ROUTES.PROFILE(userId));

    return { success: true, data: JSON.parse(JSON.stringify(user)) };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}
