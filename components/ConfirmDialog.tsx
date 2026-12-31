"use client";

import { ReactNode, useState, useTransition } from "react";

import { Button } from "./ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

interface Props {
  trigger: ReactNode;
  title: string;
  description: string;
  confirmText: string;
  onConfirm: () => Promise<void>;
}

const ConfirmDialog = ({
  trigger,
  title,
  description,
  confirmText,
  onConfirm,
}: Props) => {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleConfirm = () => {
    startTransition(async () => {
      await onConfirm();
      setOpen(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <div className="mt-2 flex justify-end gap-3">
          <DialogClose asChild>
            <Button className="btn-tertiary text-dark300_light900 cursor-pointer">
              Cancel
            </Button>
          </DialogClose>
          <Button
            className="cursor-pointer bg-red-600 text-white hover:bg-red-700"
            disabled={isPending}
            onClick={handleConfirm}
          >
            {confirmText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDialog;
