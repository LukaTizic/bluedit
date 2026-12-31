import Link from "next/link";

import ROUTES from "@/constants/routes";
import { formatNumber } from "@/lib/utils";

import DemoBadge from "../DemoBadge";
import UserAvatar from "../UserAvatar";

const UserCard = ({ _id, name, image, username, reputation, isDemo }: User) => (
  <article className="card-wrapper light-border flex items-center gap-4 rounded-xl border p-4">
    <UserAvatar
      id={_id}
      name={name}
      imageUrl={image}
      className="size-12"
      fallbackClassName="text-base tracking-normal"
    />

    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <Link href={ROUTES.PROFILE(_id)} className="min-w-0">
          <h2 className="paragraph-semibold text-dark200_light900 truncate hover:text-primary-500">
            {name}
          </h2>
        </Link>
        {isDemo && <DemoBadge />}
      </div>
      <p className="body-regular text-light400_light500 truncate">
        @{username}
      </p>
      <p className="small-medium text-dark500_light700 mt-1">
        {formatNumber(reputation || 0)} reputation
      </p>
    </div>
  </article>
);

export default UserCard;
