export const APP_NAME = "myutube";

export const APP_DESCRIPTION =
  "Search for cute cats, funny moments, and more.";

export const CURRENT_USER_ID = "r";

export type CurrentUser = {
  id: string;
  name: string;
  handle: string;
  avatar: string;
};

export const FALLBACK_CURRENT_USER: CurrentUser = {
  id: CURRENT_USER_ID,
  name: "Riley",
  handle: "@riley",
  avatar: "",
};
