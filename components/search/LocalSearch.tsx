"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { startNavigationProgress } from "@/lib/navigation-progress";
import { formUrlQuery, removeKeysFromUrlQuery } from "@/lib/url";
import { cn } from "@/lib/utils";

import { Input } from "../ui/input";

interface Props {
  imgSrc: string;
  placeholder: string;
  otherClasses?: string;
}

const LocalSearch = ({ imgSrc, placeholder, otherClasses }: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = searchParams.toString();
  const query = searchParams.get("query") || "";

  const [searchQuery, setSearchQuery] = useState(query);

  useEffect(() => {
    const value = searchQuery.trim();
    // Nothing to do on the first render, or when only the page or filter changed.
    if (value === query) return;

    const timeout = setTimeout(() => {
      const newUrl = value
        ? formUrlQuery({ params, key: "query", value })
        : removeKeysFromUrlQuery({ params, keysToRemove: ["query"] });

      startNavigationProgress();
      router.replace(newUrl, { scroll: false });
    }, 300);

    return () => clearTimeout(timeout);
  }, [searchQuery, query, params, router]);

  return (
    <div
      className={cn(
        "bg-light-900 dark:bg-dark-200 flex light-border min-h-11 grow items-center gap-1 rounded-lg border px-3",
        otherClasses
      )}
    >
      <Image src={imgSrc} width={20} height={20} alt="" />

      <Input
        type="text"
        aria-label={placeholder}
        placeholder={placeholder}
        maxLength={200}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="paragraph-regular no-focus placeholder text-dark400_light700 border-none bg-transparent shadow-none outline-none"
      />
    </div>
  );
};

export default LocalSearch;
