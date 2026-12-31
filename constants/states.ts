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
  title: "Something Went Wrong",
  message: "Even our code can have a bad day. Give it another shot.",
  button: {
    text: "Retry Request",
    href: ROUTES.HOME,
  },
};

export const EMPTY_QUESTION = {
  title: "Ahh, No Questions Yet!",
  message:
    "The question board is empty. Maybe it’s waiting for your brilliant question to get things rolling",
  button: {
    text: "Ask a Question",
    href: ROUTES.ASK_QUESTION,
  },
};

export const EMPTY_TAGS = {
  title: "No Tags Found",
  message: "Tags show up here as soon as a question uses them.",
  button: {
    text: "Ask a Question",
    href: ROUTES.ASK_QUESTION,
  },
};

export const EMPTY_ANSWERS = {
  title: "No Answers Found",
  message: "Nobody has answered yet. Be the first to help out.",
};

export const EMPTY_COLLECTIONS = {
  title: "Collections Are Empty",
  message: "Save a question with the star icon and it will show up here.",
  button: {
    text: "Browse Questions",
    href: ROUTES.HOME,
  },
};

export const EMPTY_USERS = {
  title: "No user found.",
  message: "Nobody matches this search.",
};

export const EMPTY_USER_ANSWERS = {
  title: "No Answers Yet",
  message: "Answers show up here as soon as they are posted.",
};

export const EMPTY_JOBS = {
  title: "No Jobs Found",
  message: "No open position matches this search. Try another keyword.",
};
