import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "animate-pulse rounded-md bg-[#dfe7f1] motion-reduce:animate-none dark:bg-dark-300",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
