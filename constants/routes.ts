const ROUTES = {
  HOME: "/",
  SIGN_IN: "/sign-in",
  SIGN_UP: "/sign-up",
  ASK_QUESTION: "/ask-question",
  COLLECTION: "/collection",
  COMMUNITY: "/community",
  TAGS: "/tags",
  JOBS: "/jobs",
  MY_PROFILE: "/profile",
  EDIT_PROFILE: "/profile/edit",
  PROFILE: (id: string) => `/profile/${id}`,
  QUESTION: (id: string) => `/questions/${id}`,
  EDIT_QUESTION: (id: string) => `/questions/${id}/edit`,
  ANSWER: (questionId: string, answerId: string) =>
    `/questions/${questionId}#answer-${answerId}`,
  TAG: (id: string) => `/tags/${id}`,
};

export default ROUTES;
