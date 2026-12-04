"use server";

import { redirect } from "next/navigation";
import * as poems from "@/lib/repositories/poem-repository";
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
export type Done = "started" | "added" | "completed";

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

  const done: Done = complete ? "completed" : "added";
  redirect(`/?done=${done}`);
};
