"use server";

import { redirect } from "next/navigation";
import * as favorites from "@/lib/repositories/favorite-repository";
import * as poems from "@/lib/repositories/poem-repository";
import * as views from "@/lib/repositories/view-repository";
import { getCurrentUser } from "@/lib/session";
import { lineError, normalizeLine } from "@/lib/utils/validation";

export type LineFormState = {
  error?: string;
  /** The lock ran out, so the line can't be saved to this poem. */
  lockLost?: boolean;
  /** Echoed back so the form keeps what the user wrote. */
  text?: string;
};

export type CheckOutState = { noPoems?: boolean };

/** Confirmations the home page shows after a line is saved (see app/page.tsx). */
export type Done = "started" | "added";

// Each action reads the user from the session itself: anyone can call a
// Server Action directly, not just through our forms.
const requireUser = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
};

/** The submitted line, normalized, or an error message. */
const readLine = (formData: FormData) => {
  const text = normalizeLine(String(formData.get("text") ?? ""));
  return { text, error: lineError(text) };
};

export const startPoem = async (
  _prev: LineFormState,
  formData: FormData,
): Promise<LineFormState> => {
  const user = await requireUser();
  const { text, error } = readLine(formData);
  if (error) return { error, text };

  await poems.create(user.id, text);
  redirect("/?done=started");
};

/** Checks out a random poem and opens it, or reports that none are waiting. */
export const checkOutPoem = async (): Promise<CheckOutState> => {
  const user = await requireUser();
  if (!(await poems.checkOutRandom(user.id))) return { noPoems: true };
  redirect("/poems/write?mode=continue");
};

export const addLine = async (
  _prev: LineFormState,
  formData: FormData,
): Promise<LineFormState> => {
  const user = await requireUser();
  const { text, error } = readLine(formData);
  if (error) return { error, text };

  // The poem id comes from the form, but writeLine only accepts it if this
  // user holds the poem's lock, so it can't be used to write to other poems.
  const poemId = String(formData.get("poemId") ?? "");
  const complete = formData.get("complete") === "true";
  const result = await poems.writeLine(user.id, poemId, text, { complete });
  if (!result.ok) {
    return {
      error: "Your 5 minutes ran out, so your line couldn't be added to this poem.",
      lockLost: true,
      text,
    };
  }

  if (complete) redirect(`/poems/${poemId}?finished=1`);
  const done: Done = "added";
  redirect(`/?done=${done}`);
};

/**
 * Counts one view of a completed poem and returns its new view count. Called
 * by the poem page once it has loaded in the browser, not while rendering,
 * so link prefetching never counts as a view.
 */
export const recordView = async (poemId: string): Promise<number> => {
  const user = await getCurrentUser();
  await views.record(poemId, user?.id ?? null);
  return views.count(poemId);
};

export type FavoriteState = { favorited: boolean; favoriteCount: number };

/** Favorites or unfavorites a completed poem for the signed-in user. */
export const setFavorite = async (
  poemId: string,
  favorite: boolean,
): Promise<FavoriteState | null> => {
  const user = await getCurrentUser();
  if (!user) return null;

  if (favorite) await favorites.add(user.id, poemId);
  else await favorites.remove(user.id, poemId);

  const [favorited, favoriteCount] = await Promise.all([
    favorites.isFavorited(user.id, poemId),
    favorites.count(poemId),
  ]);
  return { favorited, favoriteCount };
};
