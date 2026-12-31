import Image from "next/image";

import { formatNumber } from "@/lib/utils";

interface Props extends UserStats {
  reputation: number;
}

const BADGES = [
  { level: "GOLD", title: "Gold badges", imgUrl: "/icons/gold-medal.svg" },
  {
    level: "SILVER",
    title: "Silver badges",
    imgUrl: "/icons/silver-medal.svg",
  },
  {
    level: "BRONZE",
    title: "Bronze badges",
    imgUrl: "/icons/bronze-medal.svg",
  },
] as const;

const cardClasses =
  "light-border card-wrapper flex items-center gap-3 rounded-xl border p-4";

const Stats = ({ totalQuestions, totalAnswers, badges, reputation }: Props) => (
  <section className="mt-8">
    <h2 className="paragraph-semibold text-dark200_light900">
      Stats{" "}
      <span className="body-regular text-light400_light500">
        {formatNumber(reputation)} reputation
      </span>
    </h2>

    <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
      <div className={`${cardClasses} justify-around`}>
        <div>
          <p className="paragraph-semibold text-dark200_light900">
            {formatNumber(totalQuestions)}
          </p>
          <p className="small-regular text-dark500_light700">Questions</p>
        </div>
        <div>
          <p className="paragraph-semibold text-dark200_light900">
            {formatNumber(totalAnswers)}
          </p>
          <p className="small-regular text-dark500_light700">Answers</p>
        </div>
      </div>

      {BADGES.map(({ level, title, imgUrl }) => (
        <div key={level} className={cardClasses}>
          <Image src={imgUrl} alt="" width={28} height={35} />
          <div>
            <p className="paragraph-semibold text-dark200_light900">
              {badges[level]}
            </p>
            <p className="small-regular text-dark500_light700">{title}</p>
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default Stats;
