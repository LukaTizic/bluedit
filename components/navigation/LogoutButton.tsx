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
        className="btn-secondary body-medium text-dark300_light900 w-full cursor-pointer px-4 shadow-none"
      >
        <LogOut className={cn("size-5", !isMobileNav && "lg:hidden")} />
        <span className={cn(!isMobileNav && "max-lg:hidden")}>Log out</span>
      </Button>
    }
    title="Log out?"
    description="You will need to sign in again to ask, answer or vote."
    confirmText="Log out"
    onConfirm={signOutUser}
  />
);

export default LogoutButton;
