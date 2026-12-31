"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

import { SheetClose } from "@/components/ui/sheet";
import { sidebarLinks } from "@/constants";
import { cn } from "@/lib/utils";

interface Props {
  isMobileNav?: boolean;
  userId?: string;
}

const NavLinks = ({ isMobileNav = false, userId }: Props) => {
  const pathname = usePathname();

  return (
    <>
      {sidebarLinks.map(({ label, route, icon: Icon }) => {
        const isExternal = route.startsWith("http");
        const isProfile = route === "/profile";
        const href = isProfile && userId ? `${route}/${userId}` : route;
        // Other people's profiles belong to the community, not to "Profile".
        const isActive = isProfile
          ? pathname === href || pathname === "/profile/edit"
          : pathname === route || (route !== "/" && pathname.startsWith(route));

        const link = (
          <Link
            href={href}
            aria-current={isActive ? "page" : undefined}
            title={label}
            {...(isExternal && {
              target: "_blank",
              rel: "noopener noreferrer",
            })}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] leading-5 transition-colors",
              isActive
                ? "bg-primary-100 font-semibold text-primary-500"
                : "text-dark500_light700 font-medium hover:bg-light-800 dark:hover:bg-dark-300"
            )}
          >
            <Icon className="size-5 shrink-0" strokeWidth={1.8} aria-hidden />
            <span className={cn(!isMobileNav && "max-lg:hidden")}>{label}</span>
          </Link>
        );

        return isMobileNav ? (
          <SheetClose asChild key={label}>
            {link}
          </SheetClose>
        ) : (
          <React.Fragment key={label}>{link}</React.Fragment>
        );
      })}
    </>
  );
};

export default NavLinks;
