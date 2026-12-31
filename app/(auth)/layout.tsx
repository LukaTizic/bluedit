import React, { ReactNode } from "react";

import SocialAuthForm from "@/components/forms/SocialAuthForm";
import Logo from "@/components/navigation/Logo";

const AuthLayout = ({ children }: { children: ReactNode }) => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-light-800 px-5 py-10 dark:bg-dark-100">
      <Logo />
      <section className="background-light900_dark200 light-border mt-7 w-full max-w-[420px] rounded-2xl border p-6 sm:p-8">
        <h1 className="h2-bold text-dark100_light900">Join the conversation</h1>
        <p className="body-regular text-dark500_light700 mt-1.5">
          Ask questions, share what you know and save what helps.
        </p>
        {children}
        <SocialAuthForm />
      </section>
    </main>
  );
};

export default AuthLayout;
