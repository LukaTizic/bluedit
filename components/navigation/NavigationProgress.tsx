"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { NAVIGATION_START } from "@/lib/navigation-progress";

const GIVE_UP_AFTER_MS = 15000;

// A thin bar at the top, from the click until the next page is there.
const NavigationProgress = () => {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => setIsLoading(false), [pathname, search]);

  useEffect(() => {
    const start = () => setIsLoading(true);

    const handleClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a");

      if (
        !link?.href ||
        (link.target && link.target !== "_self") ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const url = new URL(link.href);
      const isSamePage =
        url.pathname === window.location.pathname &&
        url.search === window.location.search;

      if (url.origin === window.location.origin && !isSamePage) start();
    };

    // The capture phase, because next/link stops the default click behaviour.
    document.addEventListener("click", handleClick, true);
    window.addEventListener(NAVIGATION_START, start);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener(NAVIGATION_START, start);
    };
  }, []);

  useEffect(() => {
    if (!isLoading) return;

    const timeout = setTimeout(() => setIsLoading(false), GIVE_UP_AFTER_MS);
    return () => clearTimeout(timeout);
  }, [isLoading]);

  if (!isLoading) return null;

  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] overflow-hidden"
    >
      <div className="navigation-progress h-full bg-primary-500" />
    </div>
  );
};

export default NavigationProgress;
