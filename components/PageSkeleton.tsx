import { Skeleton } from "./ui/skeleton";

interface Props {
  title: string;
  variant: "list" | "grid" | "jobs";
  hasFilter?: boolean;
}

// Has the same layout as the real page, so nothing jumps when that arrives.
const PageSkeleton = ({ title, variant, hasFilter = false }: Props) => (
  <div role="status" aria-label={`Loading ${title.toLowerCase()}`}>
    <h1 className="h1-bold text-dark100_light900">{title}</h1>

    <div className="mt-6 flex gap-5 max-sm:flex-col">
      <Skeleton className="h-11 flex-1 rounded-lg max-sm:flex-none" />
      {hasFilter && <Skeleton className="h-11 rounded-lg sm:w-[170px]" />}
    </div>

    {variant === "list" && (
      <div className="light-border mt-5 rounded-xl border">
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="background-light900_dark200 light-border flex gap-5 border-b p-5 first:rounded-t-xl last:rounded-b-xl last:border-b-0"
          >
            <Skeleton className="h-[54px] w-[68px] shrink-0 rounded-lg max-sm:hidden" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <div className="flex gap-2 pt-1">
                <Skeleton className="h-7 w-20" />
                <Skeleton className="h-7 w-16" />
              </div>
              <Skeleton className="h-4 w-48" />
            </div>
          </div>
        ))}
      </div>
    )}

    {variant === "grid" && (
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }, (_, index) => (
          <div
            key={index}
            className="background-light900_dark200 light-border space-y-3 rounded-xl border p-5"
          >
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    )}

    {variant === "jobs" && (
      <div className="mt-6 flex flex-col gap-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="background-light900_dark200 light-border space-y-3 rounded-xl border p-5"
          >
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ))}
      </div>
    )}
  </div>
);

export default PageSkeleton;
