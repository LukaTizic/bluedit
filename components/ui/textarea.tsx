import * as React from "react";

import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-24 w-full rounded-md border px-3 py-2 text-base outline-none aria-invalid:border-red-500 md:text-sm",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
