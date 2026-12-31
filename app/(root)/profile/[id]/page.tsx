import Link from "next/link";
import { notFound } from "next/navigation";

import { auth } from "@/auth";
import AnswerCard from "@/components/cards/AnswerCard";
import QuestionCard from "@/components/cards/QuestionCard";
import TagCard from "@/components/cards/TagCard";
import DemoBadge from "@/components/DemoBadge";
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
          <div className="light-border rounded-xl border">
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
            className="size-24 rounded-full object-cover"
            fallbackClassName="text-4xl tracking-normal"
          />

          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h1 className="h2-bold text-dark100_light900">{user.name}</h1>
              {user.isDemo && <DemoBadge />}
            </div>
            <p className="paragraph-regular text-light400_light500">
              @{user.username}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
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
              <p className="paragraph-regular text-dark400_light800 mt-4 max-w-prose whitespace-pre-line break-words">
                {user.bio}
              </p>
            )}
          </div>
        </div>

        {isOwner && (
          <Button
            className="btn-secondary paragraph-medium text-dark300_light900 px-4 max-sm:self-end"
            asChild
          >
            <Link href={ROUTES.EDIT_PROFILE}>Edit profile</Link>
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

        <div className="flex w-full min-w-0 flex-1 flex-col lg:max-w-[200px]">
          <h2 className="paragraph-semibold text-dark200_light900">Top tags</h2>
          <div className="mt-4 flex flex-col gap-2.5">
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
