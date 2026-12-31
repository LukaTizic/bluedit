"use client";

import { toggleSaveQuestion } from "@/lib/actions/collection.action";
import { useSession } from "next-auth/react";
import { Star } from "lucide-react";
import React, { use, useState } from "react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

const SaveQuestion = ({
  questionId,
  hasSavedQuestionPromise,
}: {
  questionId: string;
  hasSavedQuestionPromise: Promise<ActionResponse<{ saved: boolean }>>;
}) => {
  const session = useSession();
  const userId = session?.data?.user?.id;

  const { data } = use(hasSavedQuestionPromise);
  const { saved: hasSaved } = data || {};

  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (isLoading) return;
    if (!userId) {
      return toast.error("You need to be logged in to save a question");
    }

    setIsLoading(true);

    try {
      const { success, data, error } = await toggleSaveQuestion({ questionId });

      if (!success) throw new Error(error?.message || "An error occurred.");

      toast.success(
        `Question ${data?.saved ? "saved" : "unsaved"} successfully.`
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "An error occurred."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      aria-label="Save question"
      aria-pressed={!!hasSaved}
      disabled={isLoading}
      onClick={handleSave}
      className={cn(
        "small-semibold light-border flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 disabled:opacity-60",
        hasSaved
          ? "border-primary-500! bg-primary-100 text-primary-500"
          : "text-dark500_light700 hover:border-primary-500"
      )}
    >
      <Star
        className={cn("size-4", hasSaved && "fill-current")}
        strokeWidth={1.8}
        aria-hidden
      />
      {hasSaved ? "Saved" : "Save"}
    </button>
  );
};

export default SaveQuestion;
