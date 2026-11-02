export const APP_NAME = "myutube";

export const APP_DESCRIPTION =
  "Search for cute cats, funny moments, and more.";

export const CURRENT_USER_ID = "r";

export const ADMIN_EMAIL = "riley@myutube.local";

export function catalogEmail(id: string) {
  if (id === CURRENT_USER_ID) {
    return ADMIN_EMAIL;
  }
  return `${id}@users.myutube.local`;
}

export type CurrentUser = {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  signedIn?: boolean;
  admin?: boolean;
};

export const FALLBACK_CURRENT_USER: CurrentUser = {
  id: CURRENT_USER_ID,
  name: "Riley",
  handle: "@riley",
  avatar: "",
  signedIn: false,
  admin: false,
};
