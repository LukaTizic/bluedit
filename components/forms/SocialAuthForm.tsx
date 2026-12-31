"use client";
import React from "react";
import { Button } from "../ui/button";
import Image from "next/image";
import { toast } from "sonner";
// If using client, next-auth/react import
import { signIn } from "next-auth/react";
import ROUTES from "@/constants/routes";

const SocialAuthForm = () => {
  const authButtonClass =
    "light-border-2 body-medium text-dark200_light800 min-h-11 flex-1 cursor-pointer rounded-lg border bg-light-900 shadow-none hover:bg-light-800 dark:bg-dark-300 dark:hover:bg-dark-400";

  const handleSignIn = async (provider: "google" | "github") => {
    try {
      await signIn(provider, {
        callbackUrl: ROUTES.HOME,
        // redirect: false,
      });
    } catch (error) {
      toast("Sign-in Failed", {
        description:
          error instanceof Error
            ? error.message
            : "An error occurred during sign-in",
      });
    }
  };

  return (
    <div className="mt-7">
      <p className="small-regular text-light400_light500 mb-3 text-center">
        Or continue with
      </p>
      <div className="flex flex-wrap gap-2.5">
        <Button
          className={authButtonClass}
          onClick={() => handleSignIn("google")}
        >
          <Image
            src="/icons/google.svg"
            alt="Google Logo"
            width={20}
            height={20}
            className="mr-1 object-contain"
          />
          <span>Google</span>
        </Button>
        <Button
          className={authButtonClass}
          onClick={() => handleSignIn("github")}
        >
          <Image
            src="/icons/github.svg"
            alt="Github Logo"
            width={20}
            height={20}
            className="invert-colors mr-1 object-contain"
          />
          <span>GitHub</span>
        </Button>
      </div>
    </div>
  );
};

export default SocialAuthForm;
