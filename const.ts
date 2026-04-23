export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Local auth: simply redirect to the login page
export const getLoginUrl = (returnPath?: string) => {
  if (returnPath) {
    return `/login?returnTo=${encodeURIComponent(returnPath)}`;
  }
  return "/login";
};
