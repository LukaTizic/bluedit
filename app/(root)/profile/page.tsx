import { redirect } from "next/navigation";

import { auth } from "@/auth";
import ROUTES from "@/constants/routes";

const MyProfile = async () => {
  const session = await auth();

  redirect(
    session?.user?.id ? ROUTES.PROFILE(session.user.id) : ROUTES.SIGN_IN
  );
};

export default MyProfile;
