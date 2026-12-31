import Link from "next/link";

import ROUTES from "@/constants/routes";
import { getHotQuestions } from "@/lib/actions/question.action";
import { getTags } from "@/lib/actions/tag.action";

import TagCard from "../cards/TagCard";

const RightSidebar = async () => {
  const [{ data: questions }, { data: tagData }] = await Promise.all([
    getHotQuestions(),
    getTags({ page: 1, pageSize: 5, filter: "popular" }),
  ]);
  const tags = tagData?.tags;

  return (
    <aside className="custom-scrollbar background-light900_dark200 light-border sticky right-0 top-0 flex h-screen w-[300px] shrink-0 flex-col gap-9 overflow-y-auto border-l p-6 pt-[100px] max-xl:hidden">
      <div>
        <h2 className="paragraph-semibold text-dark200_light900">
          Hot questions
        </h2>
        <div className="mt-4 flex w-full flex-col gap-3.5">
          {questions?.length ? (
            questions.map(({ _id, title }) => (
              <Link key={_id} className="group" href={ROUTES.QUESTION(_id)}>
                <p className="body-medium text-dark500_light700 line-clamp-2 break-words leading-5 group-hover:text-primary-500!">
                  {title}
                </p>
              </Link>
            ))
          ) : (
            <p className="body-regular text-dark500_light700">
              No questions yet.
            </p>
          )}
        </div>
      </div>

      <div>
        <h2 className="paragraph-semibold text-dark200_light900">
          Popular tags
        </h2>
        <div className="mt-4 flex flex-col gap-2.5">
          {tags?.length ? (
            tags.map(({ _id, name, questions }) => (
              <TagCard
                key={_id}
                _id={_id}
                name={name}
                questions={questions}
                showCount
                compact
              />
            ))
          ) : (
            <p className="body-regular text-dark500_light700">No tags yet.</p>
          )}
        </div>
      </div>
    </aside>
  );
};

export default RightSidebar;
