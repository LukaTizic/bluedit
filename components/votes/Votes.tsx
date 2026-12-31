"use client";

import { ArrowBigDown, ArrowBigUp } from "lucide-react";
import { useSession } from "next-auth/react";
import { use, useState } from "react";

import { toast } from "sonner";
import { createVote } from "@/lib/actions/vote.action";
import { cn, formatNumber } from "@/lib/utils";

interface Params {
  targetType: "question" | "answer";
  targetId: string;
  upvotes: number;
  downvotes: number;
  hasVotedPromise: Promise<ActionResponse<HasVotedResponse>>;
}

const Votes = ({
  upvotes,
  downvotes,
  hasVotedPromise,
  targetId,
  targetType,
}: Params) => {
  const session = useSession();
  const userId = session.data?.user?.id;

  const { success, data } = use(hasVotedPromise);

  const [isLoading, setIsLoading] = useState(false);

  const { hasUpvoted, hasDownvoted } = data || {};

  const handleVote = async (voteType: "upvote" | "downvote") => {
    if (!userId) {
      return toast("Please login to vote", {
        description: "Only logged-in users can vote.",
      });
    }

    setIsLoading(true);

    try {
      const result = await createVote({
        targetId,
        targetType,
        voteType,
      });

      if (!result.success) {
        return toast.error("Failed to vote", {
          description: result.error?.message,
        });
      }

      const successMessage =
        voteType === "upvote"
          ? `Upvote ${!hasUpvoted ? "added" : "removed"} successfully.`
          : `Downvote ${!hasDownvoted ? "added" : "removed"} successfully.`;

      toast.success(successMessage, {
        description: "Your vote has been recorded.",
      });
    } catch {
      toast.error("Failed to vote", {
        description: "An error occurred while voting. Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const buttons = [
    {
      type: "upvote",
      label: "Upvote",
      count: upvotes,
      isActive: success && hasUpvoted,
      Icon: ArrowBigUp,
    },
    {
      type: "downvote",
      label: "Downvote",
      count: downvotes,
      isActive: success && hasDownvoted,
      Icon: ArrowBigDown,
    },
  ] as const;

  return (
    <div className="flex items-center gap-2">
      {buttons.map(({ type, label, count, isActive, Icon }) => (
        <button
          key={type}
          type="button"
          aria-label={`${label}, ${count}`}
          aria-pressed={isActive}
          disabled={isLoading}
          onClick={() => handleVote(type)}
          className={cn(
            "small-semibold light-border flex h-8 cursor-pointer items-center gap-1 rounded-lg border pl-1.5 pr-2.5 disabled:opacity-60",
            isActive
              ? "border-primary-500! bg-primary-100 text-primary-500"
              : "text-dark500_light700 hover:border-primary-500"
          )}
        >
          <Icon
            className={cn("size-5", isActive && "fill-current")}
            strokeWidth={1.7}
            aria-hidden
          />
          {formatNumber(count)}
        </button>
      ))}
    </div>
  );
};

export default Votes;
