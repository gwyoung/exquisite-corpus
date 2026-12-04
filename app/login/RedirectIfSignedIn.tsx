import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

/** Already signed in? Then there's nothing to do here. */
export const RedirectIfSignedIn = async () => {
  if (await getCurrentUser()) redirect("/");
  return null;
};
