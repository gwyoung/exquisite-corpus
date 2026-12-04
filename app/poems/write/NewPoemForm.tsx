"use client";

import { useActionState, useState } from "react";
import { FormError } from "@/components/FormError";
import { buttonClass } from "@/components/form-styles";
import { startPoem, type LineFormState } from "@/lib/poem-actions";
import { LineField } from "./LineField";

/** Starts a new poem with its first line. */
export const NewPoemForm = () => {
  const [state, formAction, pending] = useActionState<LineFormState, FormData>(startPoem, {});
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
