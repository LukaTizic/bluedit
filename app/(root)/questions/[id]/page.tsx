import AllAnswers from "@/components/answers/AllAnswers";
import React, { Suspense } from "react";
import { after } from "next/server";
import { notFound } from "next/navigation";

import { auth } from "@/auth";
import TagCard from "@/components/cards/TagCard";
import { Preview } from "@/components/editor/Preview";
import AnswerForm from "@/components/forms/AnswerForm";
import Metric from "@/components/metric/Metric";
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

  const { author, createdAt, answers, views, tags, content } = question;

  return (
    <>
      <div className="flex-start w-full flex-col">
        <div className=" flex w-full flex-col-reverse justify-between">
          <div className="flex items-center justify-start gap-1">
            <UserAvatar
              id={author._id}
              name={author.name}
              imageUrl={author.image}
              className="size-[22px]"
              fallbackClassName="text-[10px]"
            />
            <Link href={ROUTES.PROFILE(author._id)}>
              <p className="paragraph-semibold text-dark300_light700">
                {author.name}
              </p>
            </Link>
          </div>

          <div className="flex justify-end items-center gap-4">
            <Suspense fallback={<div>Loading...</div>}>
              <Votes
                targetType="question"
                upvotes={question.upvotes}
                downvotes={question.downvotes}
                targetId={question._id}
                hasVotedPromise={hasVotedPromise}
              />
            </Suspense>
            <Suspense fallback={<div>Loading...</div>}>
              <SaveQuestion
                questionId={question._id}
                hasSavedQuestionPromise={hasSavedQuestionPromise}
              />
            </Suspense>
            {author._id === userId && (
              <EditDeleteAction
                type="question"
                itemId={question._id}
                redirectTo={ROUTES.HOME}
              />
            )}
          </div>
        </div>

        <h2 className="h2-semibold text-dark200_light900 mt-3.5 w-full">
          {question.title}
        </h2>
      </div>

      <div className="mb-8 mt-5 flex flex-wrap gap-4">
        <Metric
          imgUrl="/icons/clock.svg"
          alt="clock icon"
          value={` asked ${getTimeStamp(new Date(createdAt))}`}
          title=""
          textStyles="small-regular text-primary-500"
        />
        <Metric
          imgUrl="/icons/message.svg"
          alt="message icon"
          value={answers}
          title=""
          textStyles="small-regular text-primary-500"
        />
        <Metric
          imgUrl="/icons/eye.svg"
          alt="eye icon"
          value={formatNumber(views)}
          title=""
          textStyles="small-regular text-primary-500"
        />
      </div>

      <Preview content={content} />

      <div className="mt-8 flex flex-wrap gap-2">
        {tags.map((tag: Tag) => (
          <TagCard
            key={tag._id}
            _id={tag._id as string}
            name={tag.name}
            compact
          />
        ))}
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
          <p className="paragraph-regular text-dark400_light800">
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
