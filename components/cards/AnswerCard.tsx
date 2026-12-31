import Link from "next/link";
import { Suspense } from "react";

import ROUTES from "@/constants/routes";
import { hasVoted } from "@/lib/actions/vote.action";
import { getTimeStamp } from "@/lib/utils";

import { Preview } from "../editor/Preview";
import UserAvatar from "../UserAvatar";
import DemoBadge from "../DemoBadge";
import EditDeleteAction from "../user/EditDeleteAction";
import Votes from "../votes/Votes";

interface Props extends Answer {
  showActions?: boolean;
  // Shows only the beginning, with a link to the whole answer.
  isPreview?: boolean;
}

const AnswerCard = ({
  _id,
  author,
  content,
  createdAt,
  upvotes,
  downvotes,
  question,
  showActions = false,
  isPreview = false,
}: Props) => {
  const hasVotedPromise = hasVoted({
    targetId: _id,
    targetType: "answer",
  });

  return (
    <article className="light-border border-b py-7">
      <span id={`answer-${_id}`} className="hash-span" />

      <div className="mb-5 flex flex-col-reverse justify-between gap-5 sm:flex-row sm:items-center sm:gap-2">
        <div className="flex flex-1 items-start gap-2 sm:items-center">
          <UserAvatar
            id={author._id}
            name={author.name}
            imageUrl={author.image}
            className="size-6"
            fallbackClassName="text-[10px] tracking-normal"
          />

          <Link
            href={ROUTES.PROFILE(author._id)}
            className="flex flex-col max-sm:ml-1 sm:flex-row sm:items-center"
          >
            <p className="body-semibold text-dark300_light700">
              {author.name ?? "Anonymous"}
            </p>

            <p className="small-regular text-light400_light500 line-clamp-1 sm:ml-3">
              answered {getTimeStamp(createdAt)}
            </p>
          </Link>
          {author.isDemo && <DemoBadge />}
        </div>

        <div className="flex items-center justify-end gap-4">
          <Suspense fallback={null}>
            <Votes
              targetType="answer"
              targetId={_id}
              hasVotedPromise={hasVotedPromise}
              upvotes={upvotes}
              downvotes={downvotes}
            />
          </Suspense>
          {showActions && <EditDeleteAction type="answer" itemId={_id} />}
        </div>
      </div>

      {isPreview ? (
        <>
          <div className="max-h-40 overflow-hidden">
            <Preview content={content} />
          </div>
          <Link
            href={ROUTES.ANSWER(question, _id)}
            className="body-semibold mt-3 inline-block text-primary-500"
          >
            Read the full answer
          </Link>
        </>
      ) : (
        <Preview content={content} />
      )}
    </article>
  );
};

export default AnswerCard;
