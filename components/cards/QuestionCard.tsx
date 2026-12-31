import Link from "next/link";
import React from "react";

import ROUTES from "@/constants/routes";
import { cn, formatNumber, getExcerpt, getTimeStamp } from "@/lib/utils";

import DemoBadge from "../DemoBadge";
import EditDeleteAction from "../user/EditDeleteAction";
import UserAvatar from "../UserAvatar";
import TagCard from "./TagCard";

interface Props {
  question: Question;
  showActions?: boolean;
}

const QuestionCard = ({
  question: {
    _id,
    title,
    content,
    tags,
    author,
    createdAt,
    upvotes,
    answers,
    views,
  },
  showActions = false,
}: Props) => {
  return (
    <article className="card-wrapper light-border flex gap-5 border-b p-5 first:rounded-t-xl last:rounded-b-xl last:border-b-0">
      {/* Solid when somebody has answered, outlined while it still needs help. */}
      <div className="flex w-[68px] shrink-0 flex-col items-center gap-2.5 max-sm:hidden">
        <div
          className={cn(
            "flex w-full flex-col items-center rounded-lg border py-2",
            answers > 0
              ? "border-brand bg-brand text-white"
              : "text-dark500_light700 border-[#c3d0e0] dark:border-dark-400"
          )}
        >
          <span className="font-space-grotesk text-lg font-bold leading-5">
            {formatNumber(answers)}
          </span>
          <span className="small-medium">
            {answers === 1 ? "answer" : "answers"}
          </span>
        </div>
        <p className="small-regular text-light400_light500 text-center">
          {formatNumber(upvotes)} {upvotes === 1 ? "vote" : "votes"}
        </p>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-4">
          <Link href={ROUTES.QUESTION(_id)} className="min-w-0">
            <h3 className="text-dark200_light900 text-[17px] font-semibold leading-6 break-words hover:text-primary-500">
              {title}
            </h3>
          </Link>
          {showActions && <EditDeleteAction type="question" itemId={_id} />}
        </div>

        <p className="body-regular text-dark500_light700 mt-1.5 line-clamp-2 break-words">
          {getExcerpt(content)}
        </p>

        <div className="mt-3.5 flex flex-wrap gap-2">
          {tags.map((tag: Tag) => (
            <TagCard key={tag._id} _id={tag._id} name={tag.name} compact />
          ))}
        </div>

        <div className="small-regular text-light400_light500 mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="flex items-center gap-2">
            <UserAvatar
              id={author._id}
              name={author.name}
              imageUrl={author.image}
              className="size-5"
              fallbackClassName="text-[9px] tracking-normal"
            />
            <Link
              href={ROUTES.PROFILE(author._id)}
              className="text-dark400_light700 font-semibold hover:text-primary-500"
            >
              {author.name}
            </Link>
            {author.isDemo && <DemoBadge />}
          </span>
          <span>asked {getTimeStamp(createdAt)}</span>
          <span>{formatNumber(views)} views</span>
          <span className="sm:hidden">
            {formatNumber(answers)} {answers === 1 ? "answer" : "answers"}
          </span>
        </div>
      </div>
    </article>
  );
};

export default QuestionCard;
