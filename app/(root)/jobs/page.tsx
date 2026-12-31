import JobCard from "@/components/cards/JobCard";
import DataRenderer from "@/components/DataDataRenderer";
import Pagination from "@/components/Pagination";
import LocalSearch from "@/components/search/LocalSearch";
import { EMPTY_JOBS } from "@/constants/states";
import { getJobs } from "@/lib/jobs";
import { parsePage } from "@/lib/utils";

const FindJobs = async ({ searchParams }: RouteParams) => {
  const { page: pageParam, query } = await searchParams;
  const page = parsePage(pageParam);

  const { success, data, error } = await getJobs({ page, query });

  return (
    <>
      <h1 className="h1-bold text-dark100_light900">Jobs</h1>
      <p className="body-regular text-dark500_light700 mt-3">
        Remote jobs in software, data, design and product, from{" "}
        <a
          href="https://remotive.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-link-100"
        >
          Remotive
        </a>
        .
      </p>

      <section className="mt-6 flex">
        <LocalSearch
          imgSrc="/icons/search.svg"
          placeholder="Job title, company or location..."
        />
      </section>

      <DataRenderer
        success={success}
        error={error}
        data={data?.jobs}
        empty={EMPTY_JOBS}
        render={(jobs) => (
          <div className="mt-6 flex w-full flex-col gap-4">
            {jobs.map((job) => (
              <JobCard key={job.id} {...job} />
            ))}
          </div>
        )}
      />

      <Pagination page={page} isNext={data?.isNext || false} />
    </>
  );
};

export default FindJobs;
