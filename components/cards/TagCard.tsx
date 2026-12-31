import { X } from "lucide-react";
import Link from "next/link";
import React from "react";

import ROUTES from "@/constants/routes";
import { cn, getDeviconClassName, getTechDescription } from "@/lib/utils";

interface Props {
  _id: string;
  name: string;
  questions?: number;
  showCount?: boolean;
  compact?: boolean;
  // Shows a button that removes the tag, instead of a link to it.
  handleRemove?: () => void;
}

const chipClasses =
  "small-medium text-dark500_light700 inline-flex items-center gap-1.5 rounded-md bg-light-800 px-2.5 py-1.5 dark:bg-dark-300";

const TagCard = ({
  _id,
  name,
  questions = 0,
  showCount,
  compact,
  handleRemove,
}: Props) => {
  const iconClass = getDeviconClassName(name);

  if (handleRemove) {
    return (
      <span className={chipClasses}>
        {name}
        <button
          type="button"
          aria-label={`Remove ${name}`}
          onClick={handleRemove}
          className="cursor-pointer hover:text-primary-500"
        >
          <X className="size-3.5" />
        </button>
      </span>
    );
  }

  if (compact) {
    return (
      <Link
        href={ROUTES.TAG(_id)}
        className="group flex items-center justify-between gap-2"
      >
        <span className={cn(chipClasses, "group-hover:text-primary-500!")}>
          <i className={cn(iconClass, "empty:text-xs")} aria-hidden="true" />
          {name}
        </span>
        {showCount && (
          <span className="small-medium text-light400_light500">
            {questions}
          </span>
        )}
      </Link>
    );
  }

  return (
    <Link href={ROUTES.TAG(_id)} className="group">
      <article className="card-wrapper light-border flex h-full flex-col rounded-xl border p-5 group-hover:border-primary-500">
        <div className="flex items-center justify-between gap-3">
          <h2 className="paragraph-semibold text-dark200_light900 break-all">
            {name}
          </h2>
          <i className={cn(iconClass, "text-2xl")} aria-hidden="true" />
        </div>
        <p className="body-regular text-dark500_light700 mt-3 line-clamp-3">
          {getTechDescription(name)}
        </p>
        <p className="small-medium text-light400_light500 mt-auto pt-4">
          {questions} {questions === 1 ? "question" : "questions"}
        </p>
      </article>
    </Link>
  );
};

export default TagCard;
