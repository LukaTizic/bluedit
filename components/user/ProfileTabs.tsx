"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ReactNode } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { startNavigationProgress } from "@/lib/navigation-progress";
import { formUrlQuery } from "@/lib/url";

interface Props {
  active: "questions" | "answers";
  children: ReactNode;
}

// The tab is part of the URL, so each tab has its own pages.
const ProfileTabs = ({ active, children }: Props) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleChange = (value: string) => {
    startNavigationProgress();
    router.push(
      formUrlQuery({ params: searchParams.toString(), key: "tab", value }),
      { scroll: false }
    );
  };

  return (
    <Tabs
      value={active}
      onValueChange={handleChange}
      className="min-w-0 flex-[2]"
    >
      <TabsList>
        <TabsTrigger value="questions">Questions</TabsTrigger>
        <TabsTrigger value="answers">Answers</TabsTrigger>
      </TabsList>
      <TabsContent value={active} className="mt-5">
        {children}
      </TabsContent>
    </Tabs>
  );
};

export default ProfileTabs;
