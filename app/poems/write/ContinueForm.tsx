"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { CheckOutButton } from "@/components/CheckOutButton";
import { FormError } from "@/components/FormError";
import { buttonClass } from "@/components/form-styles";
import { addLine, type LineFormState } from "@/lib/poem-actions";
import { LineField } from "./LineField";

/** Seconds as m:ss. */
const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Navigates here when the timer runs out; the page then shows a timeout message. */
const TIMEOUT_URL = "/poems/write?mode=continue&timeout=1";

/** Adds a line to a checked-out poem, with a countdown to the lock's expiry. */
export const ContinueForm = ({
  poemId,
  lastLine,
  secondsLeft,
}: {
  poemId: string;
  lastLine: string;
  secondsLeft: number;
}) => {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<LineFormState, FormData>(addLine, {});
  const [text, setText] = useState("");
  const [remaining, setRemaining] = useState(secondsLeft);

  // Don't navigate away while a submission is in flight or its error is showing.
  const busy = useRef(false);
  useEffect(() => {
    busy.current = pending || Boolean(state.error);
  }, [pending, state.error]);

  useEffect(() => {
    // The server rounds secondsLeft down, so this deadline is never later than
    // the real one. Waiting an extra second before leaving makes sure the lock
    // has really expired by the time the page reloads.
    const deadline = Date.now() + secondsLeft * 1000;
    const timer = setInterval(() => {
      const msLeft = deadline - Date.now();
      setRemaining(Math.max(0, Math.ceil(msLeft / 1000)));
      if (msLeft <= -1000 && !busy.current) {
        clearInterval(timer);
        router.replace(TIMEOUT_URL);
      }
    }, 250);
    return () => clearInterval(timer);
  }, [secondsLeft, router]);

  const timeUp = remaining === 0;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="poemId" value={poemId} />
      <figure className="space-y-1">
        <figcaption className="text-sm font-medium text-stone-700">The line before yours</figcaption>
        <blockquote className="border-l-4 border-stone-300 pl-3 text-lg text-stone-900">
          {lastLine}
        </blockquote>
      </figure>
      <p
        className={`text-sm ${remaining <= 60 ? "font-medium text-red-700" : "text-stone-600"}`}
        role="timer"
        aria-live="off"
      >
        {timeUp ? "Time's up" : `${formatTime(remaining)} left to write your line`}
      </p>
      <FormError message={state.error} />
      {state.lockLost ? (
        <CheckOutButton label="Add to another poem" />
      ) : (
        <>
          <LineField label="Your line" text={text} onChange={setText} disabled={timeUp} />
          <label className="flex items-center gap-2 text-stone-700">
            <input
              type="checkbox"
              name="complete"
              value="true"
              disabled={timeUp}
              className="size-4 accent-stone-800"
            />
            This line completes the poem
          </label>
          <button type="submit" disabled={pending || timeUp} className={buttonClass}>
            {pending ? "Adding…" : "Add line"}
          </button>
        </>
      )}
    </form>
  );
};
