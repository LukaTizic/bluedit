"use client";

import { useSearchParams, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

import { startNavigationProgress } from "@/lib/navigation-progress";
import { formUrlQuery, removeKeysFromUrlQuery } from "@/lib/url";
import { cn } from "@/lib/utils";

import { Button } from "../ui/button";
import { CircleX } from "lucide-react";

const filters = [
  { name: "Newest", value: "newest" },
  { name: "Popular", value: "popular" },
  { name: "Unanswered", value: "unanswered" },
  { name: "Recommended", value: "recommended" },
];

const HomeFilter = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const filterParams = searchParams.get("filter");
  const [active, setActive] = useState(filterParams || "");

  // The filter can also change without a click here, for example with "Home".
  useEffect(() => setActive(filterParams || ""), [filterParams]);

  const handleTypeClick = (filter: string) => {
    let newUrl = "";

    if (filter === active) {
      setActive("");

      newUrl = removeKeysFromUrlQuery({
        params: searchParams.toString(),
        keysToRemove: ["filter"],
      });
    } else {
      setActive(filter);

      newUrl = formUrlQuery({
        params: searchParams.toString(),
        key: "filter",
        value: filter.toLowerCase(),
      });
    }

    startNavigationProgress();
    router.push(newUrl, { scroll: false });
  };

  const removeAllFilters = () => {
    setActive("");

    const newUrl = removeKeysFromUrlQuery({
      params: searchParams.toString(),
      keysToRemove: ["filter"],
    });

    startNavigationProgress();
    router.push(newUrl, { scroll: false });
  };

  return (
    <div className="mt-5 hidden flex-wrap items-center gap-1 md:flex">
      {filters.map((filter) => (
        <Button
          key={filter.name}
          className={cn(
            "body-medium cursor-pointer rounded-lg px-3.5 shadow-none",
            active === filter.value
              ? "bg-primary-100 text-primary-500 hover:bg-primary-100"
              : "text-dark500_light700 bg-transparent hover:bg-light-800 dark:hover:bg-dark-300"
          )}
          onClick={() => handleTypeClick(filter.value)}
        >
          {filter.name}
        </Button>
      ))}
      {active && (
        <Button
          className="text-dark500_light700 bg-transparent hover:bg-light-800 dark:hover:bg-dark-300"
          aria-label="Clear filter"
          onClick={() => removeAllFilters()}
        >
          <CircleX />
        </Button>
      )}
    </div>
  );
};

export default HomeFilter;
