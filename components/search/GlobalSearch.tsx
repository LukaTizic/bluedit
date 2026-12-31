"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { globalSearch } from "@/lib/actions/search.action";
import { cn } from "@/lib/utils";

import { Input } from "../ui/input";

const TYPES: { name: string; value: GlobalSearchType }[] = [
  { name: "Question", value: "question" },
  { name: "Answer", value: "answer" },
  { name: "User", value: "user" },
  { name: "Tag", value: "tag" },
];

const MIN_LENGTH = 2;

const GlobalSearch = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [type, setType] = useState<GlobalSearchType | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [results, setResults] = useState<GlobalSearchResult[]>([]);

  const query = search.trim();

  useEffect(() => {
    if (query.length < MIN_LENGTH) {
      setResults([]);
      return;
    }

    let isCurrent = true;
    setIsLoading(true);

    const timeout = setTimeout(async () => {
      const result = await globalSearch({ query, type }).catch(() => null);

      // A newer search may have started while this one was running.
      if (!isCurrent) return;

      setHasFailed(!result?.success);
      setResults(result?.data || []);
      setIsLoading(false);
    }, 300);

    return () => {
      isCurrent = false;
      clearTimeout(timeout);
    };
  }, [query, type]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  const close = () => {
    setIsOpen(false);
    setSearch("");
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[600px] max-lg:hidden"
      onKeyDown={(event) => event.key === "Escape" && setIsOpen(false)}
    >
      <div className="background-light800_darkgradient flex min-h-[56px] items-center gap-1 rounded-xl px-4">
        <Image src="/icons/search.svg" alt="" width={24} height={24} />
        <Input
          type="text"
          aria-label="Search everything"
          placeholder="Search questions, answers, people and tags..."
          maxLength={100}
          value={search}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setSearch(event.target.value);
            setIsOpen(true);
          }}
          className="paragraph-regular no-focus placeholder text-dark400_light700 border-none bg-transparent shadow-none outline-none"
        />
      </div>

      {isOpen && query.length >= MIN_LENGTH && (
        <div className="background-light900_dark200 light-border absolute top-full z-10 mt-3 w-full rounded-xl border py-5 shadow-lg">
          <div className="flex flex-wrap items-center gap-3 px-5">
            <p className="body-medium text-dark400_light900">Type:</p>
            {TYPES.map(({ name, value }) => (
              <button
                key={value}
                type="button"
                aria-pressed={type === value}
                onClick={() => setType(type === value ? null : value)}
                className={cn(
                  "small-medium cursor-pointer rounded-2xl px-5 py-2",
                  type === value
                    ? "bg-primary-500 text-light-900"
                    : "background-light700_dark300 text-dark400_light800 hover:text-primary-500"
                )}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="light-border my-4 border-t" />

          <div aria-live="polite">
            {isLoading ? (
              <p className="body-regular text-dark500_light700 px-5">
                Searching...
              </p>
            ) : results.length > 0 ? (
              results.map((result) => (
                <Link
                  key={`${result.type}-${result.id}`}
                  href={result.href}
                  onClick={close}
                  className="flex w-full items-start gap-3 px-5 py-2.5 hover:bg-light-700/50 dark:hover:bg-dark-500/50"
                >
                  <Image
                    src="/icons/tag.svg"
                    alt=""
                    width={18}
                    height={18}
                    className="invert-colors mt-1 object-contain"
                  />
                  <div className="min-w-0">
                    <p className="body-medium text-dark200_light800 line-clamp-1">
                      {result.title}
                    </p>
                    <p className="small-medium text-light400_light500 mt-1 capitalize">
                      {result.type}
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <p className="body-regular text-dark500_light700 px-5">
                {hasFailed
                  ? "The search failed. Please try again."
                  : `Nothing found for "${query}".`}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
