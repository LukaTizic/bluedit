import ROUTES from "./routes";

export const DEFAULT_EMPTY = {
  title: "No Data Found",
  message:
    "Looks like the database is taking a nap. Wake it up with some new entries.",
  button: {
    text: "Add Data",
    href: ROUTES.HOME,
  },
};

export const DEFAULT_ERROR = {
  title: "Something went wrong",
  message: "Please try again in a moment.",
  button: {
    text: "Try again",
    href: ROUTES.HOME,
  },
};

export const EMPTY_QUESTION = {
  title: "No questions yet",
  message:
    "Nothing here matches yet. Ask the first question and others can help.",
  button: {
    text: "Ask a question",
    href: ROUTES.ASK_QUESTION,
  },
};

export const EMPTY_TAGS = {
  title: "No tags found",
  message: "Tags show up here as soon as a question uses them.",
  button: {
    text: "Ask a question",
    href: ROUTES.ASK_QUESTION,
  },
};

export const EMPTY_ANSWERS = {
  title: "No answers yet",
  message: "If you know the answer, be the first to help.",
};

export const EMPTY_COLLECTIONS = {
  title: "No saved questions",
  message: "Save a question with the star icon and it will show up here.",
  button: {
    text: "Browse questions",
    href: ROUTES.HOME,
  },
};

export const EMPTY_USERS = {
  title: "Nobody found",
  message: "Nobody matches this search.",
};

export const EMPTY_USER_ANSWERS = {
  title: "No answers yet",
  message: "Answers show up here as soon as they are posted.",
};

export const EMPTY_JOBS = {
  title: "No jobs found",
  message: "No open position matches this search. Try another keyword.",
};
