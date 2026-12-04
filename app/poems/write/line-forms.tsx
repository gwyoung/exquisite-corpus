"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, type KeyboardEvent } from "react";
import CheckOutButton from "@/components/check-out-button";
import FormError from "@/components/form-error";
import { buttonClass, inputClass, labelClass } from "@/components/form-styles";
import { addLine, startPoem, type LineFormState } from "@/lib/poem-actions";
import { LINE_MAX_LENGTH } from "@/lib/utils/validation";

const initialState: LineFormState = {};

/** The counter appears once the line gets this close to the limit. */
const COUNTER_THRESHOLD = 100;

/** Seconds as m:ss. */
const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** A textarea that wraps long lines but never adds line breaks: Enter submits. */
const LineField = ({
  label,
  text,
  onChange,
  disabled,
}: {
  label: string;
  text: string;
  onChange: (text: string) => void;
  disabled?: boolean;
}) => {
  const remaining = LINE_MAX_LENGTH - text.length;

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <div>
      <label htmlFor="text" className={labelClass}>
        {label}
      </label>
      <textarea
        id="text"
        name="text"
        rows={3}
        required
        autoFocus
        maxLength={LINE_MAX_LENGTH}
        disabled={disabled}
        value={text}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        aria-describedby="text-counter"
        className={`${inputClass} resize-none`}
      />
      <p id="text-counter" aria-live="polite" className="mt-1 h-5 text-right text-sm text-stone-500">
        {remaining <= COUNTER_THRESHOLD && `${remaining} characters left`}
      </p>
    </div>
  );
};

export const NewPoemForm = () => {
  const [state, formAction, pending] = useActionState(startPoem, initialState);
  const [text, setText] = useState("");

  return (
    <form action={formAction} className="space-y-4">
      <FormError message={state.error} />
      <LineField label="First line" text={text} onChange={setText} />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Starting…" : "Start poem"}
      </button>
    </form>
  );
};

/** Navigates here when the timer runs out; the page then shows a timeout message. */
const TIMEOUT_URL = "/poems/write?mode=continue&timeout=1";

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
  const [state, formAction, pending] = useActionState(addLine, initialState);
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
