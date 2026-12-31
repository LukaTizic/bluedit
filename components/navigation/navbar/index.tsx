import React from "react";

import { auth } from "@/auth";
import GlobalSearch from "@/components/search/GlobalSearch";
import UserAvatar from "@/components/UserAvatar";

import Logo from "../Logo";
import MobileNavigation from "./MobileNavigation";
import Theme from "./Theme";

const Navbar = async () => {
  const session = await auth();

  return (
    <nav className="background-light900_dark200 light-border fixed z-50 flex h-[68px] w-full items-center justify-between gap-5 border-b px-5 sm:px-6">
      <Logo />

      <GlobalSearch />

      <div className="flex items-center gap-3">
        <Theme />
        {session?.user?.id && (
          <UserAvatar
            id={session.user.id}
            name={session.user.name!}
            imageUrl={session.user?.image}
          />
        )}

        <MobileNavigation />
      </div>
    </nav>
  );
};

export default Navbar;
