import QuestionCard from "@/components/cards/QuestionCard";
import DataRenderer from "@/components/DataDataRenderer";
import CommonFilter from "@/components/filters/CommonFilter";
import Pagination from "@/components/Pagination";
import LocalSearch from "@/components/search/LocalSearch";
import { CollectionFilters } from "@/constants/filters";
import { EMPTY_COLLECTIONS } from "@/constants/states";
import { auth } from "@/auth";
import ROUTES from "@/constants/routes";
import { redirect } from "next/navigation";
import { getSavedQuestions } from "@/lib/actions/collection.action";
import { parsePage, parsePageSize } from "@/lib/utils";

interface SearchParams {
  searchParams: Promise<{ [key: string]: string }>;
}

const Collections = async ({ searchParams }: SearchParams) => {
  const session = await auth();
  if (!session) redirect(ROUTES.SIGN_IN);

  const { page: pageParam, pageSize, query, filter } = await searchParams;

  const page = parsePage(pageParam);

  const { success, data, error } = await getSavedQuestions({
    page,
    pageSize: parsePageSize(pageSize),
    query: query || "",
    filter: filter || "",
  });

  const { collection } = data || {};

  return (
    <>
      <h1 className="h1-bold text-dark100_light900">Saved questions</h1>

      <div className="mt-6 flex justify-between gap-5 max-sm:flex-col sm:items-center">
        <LocalSearch
          imgSrc="/icons/search.svg"
          placeholder="Search questions..."
          otherClasses="flex-1"
        />
        <CommonFilter
          filters={CollectionFilters}
          otherClasses="min-h-11 sm:min-w-[170px]"
        />
      </div>

      <DataRenderer
        success={success}
        error={error}
        data={collection}
        empty={EMPTY_COLLECTIONS}
        render={(collection) => (
          <div className="light-border mt-5 rounded-xl border">
            {collection.map((item) => (
              <QuestionCard key={item._id} question={item.question} />
            ))}
          </div>
        )}
      />

      <Pagination page={page} isNext={data?.isNext || false} />
    </>
  );
};

export default Collections;
