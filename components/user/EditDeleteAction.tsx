"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import ROUTES from "@/constants/routes";
import { deleteAnswer } from "@/lib/actions/answers.action";
import { deleteQuestion } from "@/lib/actions/question.action";

import ConfirmDialog from "../ConfirmDialog";

interface Props {
  type: "question" | "answer";
  itemId: string;
  // Where to go after the delete. Without it, the current page is refreshed.
  redirectTo?: string;
}

const EditDeleteAction = ({ type, itemId, redirectTo }: Props) => {
  const router = useRouter();

  const handleDelete = async () => {
    const { success, error } =
      type === "question"
        ? await deleteQuestion({ questionId: itemId })
        : await deleteAnswer({ answerId: itemId });

    if (!success) {
      toast.error(`Failed to delete the ${type}`, {
        description: error?.message,
      });
      return;
    }

    toast.success(type === "question" ? "Question deleted" : "Answer deleted");

    if (redirectTo) router.replace(redirectTo);
    else router.refresh();
  };

  return (
    <div className="flex items-center gap-3">
      {type === "question" && (
        <Link href={ROUTES.EDIT_QUESTION(itemId)} aria-label="Edit question">
          <Image src="/icons/edit.svg" alt="" width={16} height={16} />
        </Link>
      )}

      <ConfirmDialog
        trigger={
          <button
            type="button"
            aria-label={`Delete ${type}`}
            className="cursor-pointer"
          >
            <Image src="/icons/trash.svg" alt="" width={16} height={16} />
          </button>
        }
        title={`Delete this ${type}?`}
        description={
          type === "question"
            ? "This also deletes all of its answers. It cannot be undone."
            : "This cannot be undone."
        }
        confirmText="Delete"
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default EditDeleteAction;
