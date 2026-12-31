import { AnswerFilters } from "@/constants/filters";
import { EMPTY_ANSWERS } from "@/constants/states";

import AnswerCard from "../cards/AnswerCard";
import DataRenderer from "../DataDataRenderer";
import CommonFilter from "../filters/CommonFilter";
import Pagination from "../Pagination";

interface Props extends ActionResponse<Answer[]> {
  page: number;
  isNext: boolean;
  totalAnswers: number;
  userId?: string;
}

const AllAnswers = ({
  page,
  isNext,
  data,
  success,
  error,
  totalAnswers,
  userId,
}: Props) => {
  return (
    <div className="mt-11">
      <div className="flex items-center justify-between">
        <h2 className="h3-bold text-dark200_light900">
          {totalAnswers} {totalAnswers === 1 ? "Answer" : "Answers"}
        </h2>
        {totalAnswers > 1 && <CommonFilter filters={AnswerFilters} />}
      </div>

      <DataRenderer
        data={data}
        error={error}
        success={success}
        empty={EMPTY_ANSWERS}
        render={(answers) =>
          answers.map((answer) => (
            <AnswerCard
              key={answer._id}
              {...answer}
              showActions={answer.author._id === userId}
            />
          ))
        }
      />

      <Pagination page={page} isNext={isNext} />
    </div>
  );
};

export default AllAnswers;
