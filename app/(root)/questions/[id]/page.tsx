import AllAnswers from "@/components/answers/AllAnswers";
import React, { Suspense } from "react";
import { after } from "next/server";
import { notFound } from "next/navigation";

import { auth } from "@/auth";
import TagCard from "@/components/cards/TagCard";
import { Preview } from "@/components/editor/Preview";
import AnswerForm from "@/components/forms/AnswerForm";
import DemoBadge from "@/components/DemoBadge";
import UserAvatar from "@/components/UserAvatar";
import Votes from "@/components/votes/Votes";
import ROUTES from "@/constants/routes";
import { getAnswers } from "@/lib/actions/answers.action";
import { getQuestion, incrementViews } from "@/lib/actions/question.action";
import { hasVoted } from "@/lib/actions/vote.action";
import { recordInteraction } from "@/lib/interactions";
import { formatNumber, getTimeStamp, parsePage } from "@/lib/utils";
import Link from "next/link";
import SaveQuestion from "@/components/questions/SaveQuestion";
import EditDeleteAction from "@/components/user/EditDeleteAction";
import { hasSavedQuestion } from "@/lib/actions/collection.action";

const QuestionDetails = async ({ params, searchParams }: RouteParams) => {
  const { id } = await params;
  const { page: pageParam, filter } = await searchParams;
  const page = parsePage(pageParam);

  const { success, data: question } = await getQuestion({ questionId: id });

  if (!success || !question) {
    return notFound();
  }

  const session = await auth();
  const userId = session?.user?.id;

  after(async () => {
    await incrementViews({ questionId: id });

    if (userId) {
      await recordInteraction({
        user: userId,
        action: "view",
        actionId: id,
        actionType: "question",
      });
    }
  });

  const {
    success: areAnswersLoaded,
    data: answersResult,
    error: answersError,
  } = await getAnswers({
    questionId: id,
    page,
    pageSize: 10,
    filter,
  });

  const hasVotedPromise = hasVoted({
    targetId: question._id,
    targetType: "question",
  });

  const hasSavedQuestionPromise = hasSavedQuestion({
    questionId: question._id,
  });

  const { author, createdAt, views, tags, content } = question;

  return (
    <>
      <header className="light-border border-b pb-5">
        <div className="flex items-start justify-between gap-4">
          <h1 className="h2-semibold text-dark200_light900 min-w-0 break-words">
            {question.title}
          </h1>
          {author._id === userId && (
            <div className="pt-2">
              <EditDeleteAction
                type="question"
                itemId={question._id}
                redirectTo={ROUTES.HOME}
              />
            </div>
          )}
        </div>

        <div className="small-regular text-light400_light500 mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="flex items-center gap-2">
            <UserAvatar
              id={author._id}
              name={author.name}
              imageUrl={author.image}
              className="size-6"
              fallbackClassName="text-[10px] tracking-normal"
            />
            <Link
              href={ROUTES.PROFILE(author._id)}
              className="body-semibold text-dark300_light700 hover:text-primary-500"
            >
              {author.name}
            </Link>
            {author.isDemo && <DemoBadge />}
          </span>
          <span>asked {getTimeStamp(createdAt)}</span>
          <span>{formatNumber(views)} views</span>
        </div>
      </header>

      <div className="mt-6">
        <Preview content={content} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {tags.map((tag: Tag) => (
            <TagCard
              key={tag._id}
              _id={tag._id as string}
              name={tag.name}
              compact
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Suspense fallback={null}>
            <Votes
              targetType="question"
              upvotes={question.upvotes}
              downvotes={question.downvotes}
              targetId={question._id}
              hasVotedPromise={hasVotedPromise}
            />
          </Suspense>
          <Suspense fallback={null}>
            <SaveQuestion
              questionId={question._id}
              hasSavedQuestionPromise={hasSavedQuestionPromise}
            />
          </Suspense>
        </div>
      </div>

      <section className="my-5">
        <AllAnswers
          page={page}
          isNext={answersResult?.isNext || false}
          userId={userId}
          data={answersResult?.answers}
          success={areAnswersLoaded}
          error={answersError}
          totalAnswers={answersResult?.totalAnswers || 0}
        />
      </section>

      <section className="my-5">
        {userId ? (
          <AnswerForm questionId={question._id} />
        ) : (
          <p className="paragraph-regular text-dark400_light800 light-border rounded-xl border px-5 py-4">
            <Link href={ROUTES.SIGN_IN} className="text-link-100">
              Sign in
            </Link>{" "}
            to answer this question.
          </p>
        )}
      </section>
    </>
  );
};

export default QuestionDetails;
