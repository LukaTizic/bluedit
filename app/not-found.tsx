import Link from "next/link";

import { Button } from "@/components/ui/button";
import ROUTES from "@/constants/routes";

const NotFound = () => (
  <main className="background-light850_dark100 flex min-h-screen flex-col items-center justify-center px-6 text-center">
    <h1 className="h1-bold text-dark100_light900">Page not found</h1>
    <p className="paragraph-regular text-dark500_light700 mt-4 max-w-md">
      This page does not exist, or it has been deleted.
    </p>
    <Button className="primary-gradient mt-8 !text-light-900" asChild>
      <Link href={ROUTES.HOME}>Back to all questions</Link>
    </Button>
  </main>
);

export default NotFound;
