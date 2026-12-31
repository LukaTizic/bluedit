"use server";

import ROUTES from "@/constants/routes";
import { Answer, Question, Tag, User } from "@/database";

import action from "../handlers/action";
import handleError from "../handlers/error";
import { escapeRegex } from "../utils";
import { GlobalSearchSchema } from "../validations";

export async function globalSearch(
  params: GlobalSearchParams
): Promise<ActionResponse<GlobalSearchResult[]>> {
  const validationResult = await action({ params, schema: GlobalSearchSchema });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { query, type } = validationResult.params!;
  const search = { $regex: escapeRegex(query), $options: "i" };
  const limit = type ? 8 : 3;

  const searches: Record<
    GlobalSearchType,
    () => Promise<GlobalSearchResult[]>
  > = {
    question: async () => {
      const questions = await Question.find({ title: search })
        .select("title")
        .sort({ views: -1 })
        .limit(limit);

      return questions.map((question) => ({
        id: question._id.toString(),
        type: "question",
        title: question.title,
        href: ROUTES.QUESTION(question._id.toString()),
      }));
    },
    answer: async () => {
      const answers = await Answer.find({ content: search })
        .select("question")
        .populate("question", "title")
        .sort({ upvotes: -1 })
        .limit(limit);

      return answers
        .filter((answer) => answer.question)
        .map((answer) => ({
          id: answer._id.toString(),
          type: "answer",
          title: `Answer to: ${answer.question.title}`,
          href: ROUTES.ANSWER(
            answer.question._id.toString(),
            answer._id.toString()
          ),
        }));
    },
    user: async () => {
      const users = await User.find({
        $or: [{ name: search }, { username: search }],
      })
        .select("name username")
        .sort({ reputation: -1 })
        .limit(limit);

      return users.map((user) => ({
        id: user._id.toString(),
        type: "user",
        title: `${user.name} (@${user.username})`,
        href: ROUTES.PROFILE(user._id.toString()),
      }));
    },
    tag: async () => {
      const tags = await Tag.find({ name: search, questions: { $gt: 0 } })
        .select("name")
        .sort({ questions: -1 })
        .limit(limit);

      return tags.map((tag) => ({
        id: tag._id.toString(),
        type: "tag",
        title: tag.name,
        href: ROUTES.TAG(tag._id.toString()),
      }));
    },
  };

  try {
    const results = await Promise.all(
      type
        ? [searches[type]()]
        : Object.values(searches).map((runSearch) => runSearch())
    );

    return { success: true, data: results.flat() };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}
