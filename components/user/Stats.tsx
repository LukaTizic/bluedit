import Image from "next/image";

import { formatNumber } from "@/lib/utils";

interface Props extends UserStats {
  reputation: number;
}

const BADGES = [
  { level: "GOLD", title: "Gold Badges", imgUrl: "/icons/gold-medal.svg" },
  {
    level: "SILVER",
    title: "Silver Badges",
    imgUrl: "/icons/silver-medal.svg",
  },
  {
    level: "BRONZE",
    title: "Bronze Badges",
    imgUrl: "/icons/bronze-medal.svg",
  },
] as const;

const cardClasses =
  "light-border background-light900_dark300 flex flex-wrap items-center gap-4 rounded-md border p-6 shadow-light-300 dark:shadow-dark-200";

const Stats = ({ totalQuestions, totalAnswers, badges, reputation }: Props) => (
  <section className="mt-10">
    <h2 className="h3-semibold text-dark200_light900">
      Stats{" "}
      <span className="small-semibold primary-text-gradient">
        {formatNumber(reputation)} reputation
      </span>
    </h2>

    <div className="mt-5 grid grid-cols-1 gap-5 xs:grid-cols-2 md:grid-cols-4">
      <div className={`${cardClasses} justify-evenly`}>
        <div>
          <p className="paragraph-semibold text-dark200_light900">
            {formatNumber(totalQuestions)}
          </p>
          <p className="body-medium text-dark400_light700">Questions</p>
        </div>
        <div>
          <p className="paragraph-semibold text-dark200_light900">
            {formatNumber(totalAnswers)}
          </p>
          <p className="body-medium text-dark400_light700">Answers</p>
        </div>
      </div>

      {BADGES.map(({ level, title, imgUrl }) => (
        <div key={level} className={cardClasses}>
          <Image src={imgUrl} alt="" width={40} height={50} />
          <div>
            <p className="paragraph-semibold text-dark200_light900">
              {badges[level]}
            </p>
            <p className="body-medium text-dark400_light700">{title}</p>
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default Stats;
