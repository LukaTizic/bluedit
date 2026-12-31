import { getTimeStamp } from "@/lib/utils";

import { Badge } from "../ui/badge";

const JobCard = ({
  title,
  company,
  type,
  location,
  salary,
  summary,
  publishedAt,
  url,
}: Job) => (
  <article className="card-wrapper light-border rounded-xl border p-5">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
      <div>
        <h2 className="base-semibold text-dark200_light900">{title}</h2>
        <p className="body-medium text-dark400_light700 mt-1">{company}</p>
      </div>
      <Badge className="background-light800_dark300 text-dark400_light700 small-medium whitespace-normal rounded-md border-none px-2.5 py-1.5">
        {location}
      </Badge>
    </div>

    <p className="body-regular text-dark500_light700 mt-4 break-words">
      {summary}
    </p>

    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
      <p className="small-medium text-light400_light500 first-letter:uppercase">
        {[type, salary, `posted ${getTimeStamp(new Date(publishedAt))}`]
          .filter(Boolean)
          .join(", ")}
      </p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="body-semibold text-primary-500 hover:underline"
      >
        View job on Remotive
      </a>
    </div>
  </article>
);

export default JobCard;
