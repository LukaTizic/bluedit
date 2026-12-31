"use client";

import { LogOut } from "lucide-react";

import { signOutUser } from "@/lib/actions/auth.action";
import { cn } from "@/lib/utils";

import ConfirmDialog from "../ConfirmDialog";
import { Button } from "../ui/button";

const LogoutButton = ({ isMobileNav = false }: { isMobileNav?: boolean }) => (
  <ConfirmDialog
    trigger={
      <Button
        aria-label="Logout"
        className="base-medium w-full cursor-pointer border-2 !bg-transparent px-4 py-3 hover:border-red-500"
      >
        <LogOut
          className={cn("size-5 text-primary-500", !isMobileNav && "lg:hidden")}
        />
        <span
          className={cn(
            "primary-text-gradient",
            !isMobileNav && "max-lg:hidden"
          )}
        >
          Logout
        </span>
      </Button>
    }
    title="Log out?"
    description="You will need to sign in again to ask, answer or vote."
    confirmText="Log out"
    onConfirm={signOutUser}
  />
);

export default LogoutButton;
