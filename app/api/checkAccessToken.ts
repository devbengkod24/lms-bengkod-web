import Cookies from "js-cookie";

export const loggedIn = () => {
  return Cookies.get("access_token") !== undefined;
};
