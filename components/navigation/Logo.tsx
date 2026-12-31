import Link from "next/link";

import ROUTES from "@/constants/routes";

const Logo = () => (
  <Link href={ROUTES.HOME} className="flex items-center gap-2.5">
    <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
      <path
        fill="#0b5fe8"
        d="M8 2h16a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H14l-7 5v-5.1A6 6 0 0 1 2 20V8a6 6 0 0 1 6-6Z"
      />
      <path
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m10 14.5 4 4 8-9"
      />
    </svg>
    <span className="font-space-grotesk text-dark100_light900 text-[22px] font-bold tracking-[-0.02em]">
      Bluedit
    </span>
  </Link>
);

export default Logo;
