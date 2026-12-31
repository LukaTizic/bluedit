export const NAVIGATION_START = "bluedit:navigation-start";

// Call this next to router.push(). Links are picked up automatically.
export const startNavigationProgress = () =>
  window.dispatchEvent(new Event(NAVIGATION_START));
