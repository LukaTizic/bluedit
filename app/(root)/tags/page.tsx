import TagCard from "@/components/cards/TagCard";
import DataRenderer from "@/components/DataDataRenderer";
import CommonFilter from "@/components/filters/CommonFilter";
import Pagination from "@/components/Pagination";
import LocalSearch from "@/components/search/LocalSearch";
import { TagFilters } from "@/constants/filters";
import { EMPTY_TAGS } from "@/constants/states";
import { getTags } from "@/lib/actions/tag.action";
import React from "react";
import { parsePage, parsePageSize } from "@/lib/utils";

const Tags = async ({ searchParams }: RouteParams) => {
  const { page: pageParam, pageSize, query, filter } = await searchParams;

  const page = parsePage(pageParam);

  const { success, data, error } = await getTags({
    page,
    pageSize: parsePageSize(pageSize),
    query,
    filter,
  });

  const { tags } = data || {};

  return (
    <>
      <h1 className="h1-bold text-dark100_light900 text-3xl">Tags</h1>

      <section className="mt-11 flex justify-between gap-5 max-sm:flex-col sm:items-center">
        <LocalSearch
          imgSrc="/icons/search.svg"
          placeholder="Search by tag name"
          otherClasses="flex-1"
        />
        <CommonFilter
          filters={TagFilters}
          otherClasses="min-h-[56px] sm:min-w-[170px]"
        />
      </section>
      <DataRenderer
        success={success}
        error={error}
        data={tags}
        empty={EMPTY_TAGS}
        render={(tags) => (
          <div className="mt-10 flex w-full flex-wrap gap-4">
            {tags.map((tag) => (
              <TagCard key={tag._id} {...tag} />
            ))}
          </div>
        )}
      />

      <Pagination page={page} isNext={data?.isNext || false} />
    </>
  );
};

export default Tags;
