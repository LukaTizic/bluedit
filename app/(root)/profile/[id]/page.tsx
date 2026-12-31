import Link from "next/link";
import { notFound } from "next/navigation";

import { auth } from "@/auth";
import AnswerCard from "@/components/cards/AnswerCard";
import QuestionCard from "@/components/cards/QuestionCard";
import TagCard from "@/components/cards/TagCard";
import DataRenderer from "@/components/DataDataRenderer";
import Pagination from "@/components/Pagination";
import { Button } from "@/components/ui/button";
import ProfileLink from "@/components/user/ProfileLink";
import ProfileTabs from "@/components/user/ProfileTabs";
import Stats from "@/components/user/Stats";
import UserAvatar from "@/components/UserAvatar";
import ROUTES from "@/constants/routes";
import { EMPTY_QUESTION, EMPTY_USER_ANSWERS } from "@/constants/states";
import {
  getUser,
  getUserAnswers,
  getUserQuestions,
  getUserStats,
  getUserTopTags,
} from "@/lib/actions/user.action";
import { parsePage } from "@/lib/utils";

const Questions = async ({
  userId,
  page,
  isOwner,
}: {
  userId: string;
  page: number;
  isOwner: boolean;
}) => {
  const { success, data, error } = await getUserQuestions({ userId, page });

  return (
    <>
      <DataRenderer
        success={success}
        error={error}
        data={data?.questions}
        empty={
          isOwner ? EMPTY_QUESTION : { ...EMPTY_QUESTION, button: undefined }
        }
        render={(questions) => (
          <div className="flex w-full flex-col gap-6">
            {questions.map((question) => (
              <QuestionCard
                key={question._id}
                question={question}
                showActions={isOwner}
              />
            ))}
          </div>
        )}
      />
      <Pagination page={page} isNext={data?.isNext || false} />
    </>
  );
};

const Answers = async ({
  userId,
  page,
  isOwner,
}: {
  userId: string;
  page: number;
  isOwner: boolean;
}) => {
  const { success, data, error } = await getUserAnswers({ userId, page });

  return (
    <>
      <DataRenderer
        success={success}
        error={error}
        data={data?.answers}
        empty={EMPTY_USER_ANSWERS}
        render={(answers) =>
          answers.map((answer) => (
            <AnswerCard
              key={answer._id}
              {...answer}
              showActions={isOwner}
              isPreview
            />
          ))
        }
      />
      <Pagination page={page} isNext={data?.isNext || false} />
    </>
  );
};

const Profile = async ({ params, searchParams }: RouteParams) => {
  const { id } = await params;
  const { page: pageParam, tab } = await searchParams;

  const { success, data: user } = await getUser({ userId: id });
  if (!success || !user) notFound();

  const [session, { data: stats }, { data: topTags }] = await Promise.all([
    auth(),
    getUserStats({ userId: id }),
    getUserTopTags({ userId: id }),
  ]);

  const isOwner = session?.user?.id === id;
  const page = parsePage(pageParam);
  const activeTab = tab === "answers" ? "answers" : "questions";
  const joined = new Date(user.createdAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <section className="flex flex-col-reverse items-start justify-between gap-6 sm:flex-row">
        <div className="flex flex-col items-start gap-4 lg:flex-row">
          <UserAvatar
            id={user._id}
            name={user.name}
            imageUrl={user.image}
            className="size-[140px] rounded-full object-cover"
            fallbackClassName="text-6xl font-bolder"
          />

          <div className="mt-3">
            <h1 className="h2-bold text-dark100_light900">{user.name}</h1>
            <p className="paragraph-regular text-dark200_light800">
              @{user.username}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-start gap-5">
              {user.portfolio && (
                <ProfileLink
                  imgUrl="/icons/link.svg"
                  href={user.portfolio}
                  title="Portfolio"
                />
              )}
              {user.location && (
                <ProfileLink
                  imgUrl="/icons/location.svg"
                  title={user.location}
                />
              )}
              <ProfileLink
                imgUrl="/icons/calendar.svg"
                title={`Joined ${joined}`}
              />
            </div>

            {user.bio && (
              <p className="paragraph-regular text-dark400_light800 mt-8 whitespace-pre-line break-words">
                {user.bio}
              </p>
            )}
          </div>
        </div>

        {isOwner && (
          <Button
            className="btn-secondary paragraph-medium text-dark300_light900 min-h-12 min-w-44 px-4 py-3 max-sm:self-end"
            asChild
          >
            <Link href={ROUTES.EDIT_PROFILE}>Edit Profile</Link>
          </Button>
        )}
      </section>

      {stats && <Stats {...stats} reputation={user.reputation || 0} />}

      <section className="mt-10 flex gap-10 max-lg:flex-col">
        <ProfileTabs active={activeTab}>
          {activeTab === "answers" ? (
            <Answers userId={id} page={page} isOwner={isOwner} />
          ) : (
            <Questions userId={id} page={page} isOwner={isOwner} />
          )}
        </ProfileTabs>

        <div className="flex w-full min-w-[230px] flex-1 flex-col lg:max-w-[250px]">
          <h2 className="h3-bold text-dark200_light900">Top Tags</h2>
          <div className="mt-7 flex flex-col gap-4">
            {topTags?.length ? (
              topTags.map((tag) => (
                <TagCard key={tag._id} {...tag} showCount compact />
              ))
            ) : (
              <p className="body-regular text-dark500_light700">No tags yet.</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default Profile;
