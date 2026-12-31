"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { startNavigationProgress } from "@/lib/navigation-progress";
import { formUrlQuery } from "@/lib/url";
import { cn } from "@/lib/utils";

import { Button } from "./ui/button";

interface Props {
  page: number;
  isNext: boolean;
  containerClasses?: string;
}

const Pagination = ({ page, isNext, containerClasses }: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  if (page === 1 && !isNext) return null;

  const goTo = (value: number) => {
    startNavigationProgress();
    router.push(
      formUrlQuery({
        params: searchParams.toString(),
        key: "page",
        value: value.toString(),
      })
    );
  };

  const buttonClasses =
    "btn body-medium text-dark200_light800 min-h-9 cursor-pointer shadow-none";

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "mt-10 flex w-full items-center justify-center gap-2",
        containerClasses
      )}
    >
      {page > 1 && (
        <Button className={buttonClasses} onClick={() => goTo(page - 1)}>
          Previous
        </Button>
      )}

      <p className="body-semibold flex items-center justify-center rounded-md bg-brand px-3.5 py-2 text-white">
        {page}
      </p>

      {isNext && (
        <Button className={buttonClasses} onClick={() => goTo(page + 1)}>
          Next
        </Button>
      )}
    </nav>
  );
};

export default Pagination;
