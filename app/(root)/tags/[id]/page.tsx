import QuestionCard from "@/components/cards/QuestionCard";
import DataRenderer from "@/components/DataDataRenderer";
import Pagination from "@/components/Pagination";
import LocalSearch from "@/components/search/LocalSearch";
import { EMPTY_QUESTION } from "@/constants/states";
import { getTagQuestions } from "@/lib/actions/tag.action";
import { notFound } from "next/navigation";
import React from "react";
import { parsePage, parsePageSize } from "@/lib/utils";

const Page = async ({ params, searchParams }: RouteParams) => {
  const { id } = await params;
  const { page: pageParam, pageSize, query } = await searchParams;

  const page = parsePage(pageParam);

  const { success, data, error } = await getTagQuestions({
    tagId: id,
    page,
    pageSize: parsePageSize(pageSize),
    query,
  });

  if (error && !data) notFound();

  const { tag, questions } = data || {};
  return (
    <>
      <section className="flex w-full flex-col-reverse justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="h1-bold text-dark100_light900 uppercase tracking-wide">
          {tag?.name}
        </h1>
      </section>

      <section className="mt-11">
        <LocalSearch
          imgSrc="/icons/search.svg"
          placeholder="Search questions..."
          otherClasses="flex-1"
        />
      </section>

      <DataRenderer
        success={success}
        error={error}
        data={questions}
        empty={EMPTY_QUESTION}
        render={(questions) => (
          <div className="mt-10 flex w-full flex-col gap-6">
            {questions.map((question) => (
              <QuestionCard key={question._id} question={question} />
            ))}
          </div>
        )}
      />

      <Pagination page={page} isNext={data?.isNext || false} />
    </>
  );
};

export default Page;
