"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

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

      router.replace(newUrl, { scroll: false });
    }, 300);

    return () => clearTimeout(timeout);
  }, [searchQuery, query, params, router]);

  return (
    <div
      className={cn(
        "background-light800_darkgradient flex min-h-[56px] grow items-center gap-4 rounded-[10px] px-4",
        otherClasses
      )}
    >
      <Image src={imgSrc} width={24} height={24} alt="" />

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
