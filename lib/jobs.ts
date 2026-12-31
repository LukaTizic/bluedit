import { unstable_cache } from "next/cache";

import logger from "./logger";

interface RemotiveJob {
  id: number;
  url: string;
  title: string;
  company_name: string;
  category?: string;
  job_type?: string;
  publication_date: string;
  candidate_required_location?: string;
  salary?: string;
  description?: string;
}

const API_URL = "https://remotive.com/api/remote-jobs";

// Remotive asks for at most four requests a day, so the whole list is cached
// and searched here instead of sending every search to them.
// https://github.com/remotive-com/remote-jobs-api
const TECH_CATEGORY =
  /software|devops|data|information tech|\bqa\b|design|product/i;

const CACHE_SECONDS = 60 * 60 * 6;
const RETRY_AFTER_MS = 60 * 1000;

let lastFailure = 0;

const toSummary = (html = "") => {
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&[#\w]+;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

  return text.length > 280 ? `${text.slice(0, 280).trimEnd()}…` : text;
};

const fetchJobs = unstable_cache(
  async (): Promise<Job[]> => {
    const response = await fetch(API_URL, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) throw new Error(`Remotive returned ${response.status}`);

    const { jobs } = (await response.json()) as { jobs: RemotiveJob[] };

    return jobs
      .filter(
        (job) =>
          /^https?:\/\//.test(job.url) && TECH_CATEGORY.test(job.category || "")
      )
      .map((job) => ({
        id: job.id,
        url: job.url,
        title: job.title,
        company: job.company_name,
        type: (job.job_type || "").replace(/_/g, " "),
        location: job.candidate_required_location || "Worldwide",
        salary: job.salary || "",
        summary: toSummary(job.description),
        publishedAt: job.publication_date,
      }));
  },
  ["remotive-tech-jobs"],
  { revalidate: CACHE_SECONDS }
);

export async function getJobs({
  page = 1,
  pageSize = 10,
  query = "",
}: PaginatedSearchParams): Promise<
  ActionResponse<{ jobs: Job[]; isNext: boolean }>
> {
  const unavailable = {
    success: false,
    error: { message: "Jobs are not available right now" },
  };

  if (Date.now() - lastFailure < RETRY_AFTER_MS) return unavailable;

  try {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);

    const jobs = (await fetchJobs()).filter((job) => {
      const text =
        `${job.title} ${job.company} ${job.location} ${job.type}`.toLowerCase();

      return words.every((word) => text.includes(word));
    });

    const skip = (page - 1) * pageSize;

    return {
      success: true,
      data: {
        jobs: jobs.slice(skip, skip + pageSize),
        isNext: jobs.length > skip + pageSize,
      },
    };
  } catch (error) {
    lastFailure = Date.now();
    logger.error({ err: error }, "Failed to load jobs");

    return unavailable;
  }
}
