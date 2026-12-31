import UserCard from "@/components/cards/UserCard";
import DataRenderer from "@/components/DataDataRenderer";
import CommonFilter from "@/components/filters/CommonFilter";
import Pagination from "@/components/Pagination";
import LocalSearch from "@/components/search/LocalSearch";
import { UserFilters } from "@/constants/filters";
import { EMPTY_USERS } from "@/constants/states";
import { getUsers } from "@/lib/actions/user.action";
import { parsePage, parsePageSize } from "@/lib/utils";

const Community = async ({ searchParams }: RouteParams) => {
  const { page: pageParam, pageSize, query, filter } = await searchParams;

  const page = parsePage(pageParam);

  const { success, data, error } = await getUsers({
    page,
    pageSize: parsePageSize(pageSize),
    query,
    filter,
  });

  const { users } = data || {};

  return (
    <div>
      <h1 className="h1-bold text-dark100_light900">Community</h1>

      <div className="mt-6 flex justify-between gap-5 max-sm:flex-col sm:items-center">
        <LocalSearch
          imgSrc="/icons/search.svg"
          placeholder="Search by name or username"
          otherClasses="flex-1"
        />
        <CommonFilter
          filters={UserFilters}
          otherClasses="min-h-11 sm:min-w-[170px]"
        />
      </div>

      <DataRenderer
        success={success}
        error={error}
        data={users}
        empty={EMPTY_USERS}
        render={(users) => (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {users.map((user) => (
              <UserCard key={user._id} {...user} />
            ))}
          </div>
        )}
      />

      <Pagination page={page} isNext={data?.isNext || false} />
    </div>
  );
};

export default Community;
