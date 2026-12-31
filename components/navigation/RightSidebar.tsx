import Image from "next/image";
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
    <aside className="custom-scrollbar background-light900_dark200 light-border sticky right-0 top-0 flex h-screen w-[350px] shrink-0 flex-col gap-6 overflow-y-auto border-l p-6 pt-36 shadow-light-300 dark:shadow-none max-xl:hidden">
      <div>
        <h3 className="h3-bold text-primary-500">Hot Questions</h3>
        <div className="mt-7 flex w-full flex-col gap-[30px]">
          {questions?.length ? (
            questions.map(({ _id, title }) => (
              <Link
                key={_id}
                className="flex items-center justify-between gap-7"
                href={ROUTES.QUESTION(_id)}
              >
                <p className="body-medium text-dark500_light700 line-clamp-2 break-words">
                  {title}
                </p>

                <Image
                  src="/icons/chevron-right.svg"
                  alt=""
                  width={20}
                  height={20}
                  className="invert-colors"
                />
              </Link>
            ))
          ) : (
            <p className="body-regular text-dark500_light700">
              No questions yet.
            </p>
          )}
        </div>
      </div>

      <div className="mt-10">
        <h3 className="h3-bold text-primary-500">Popular Tags</h3>
        <div className="mt-7 flex flex-col gap-4">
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
