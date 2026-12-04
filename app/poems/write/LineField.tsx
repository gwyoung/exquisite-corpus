"use client";

import type { KeyboardEvent } from "react";
import { inputClass, labelClass } from "@/components/form-styles";
import { LINE_MAX_LENGTH } from "@/lib/utils/validation";

/** The counter appears once the line gets this close to the limit. */
const COUNTER_THRESHOLD = 100;

/** A textarea that wraps long lines but never adds line breaks: Enter submits. */
export const LineField = ({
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
