"use client";

import { useActionState } from "react";
import { FormError } from "@/components/FormError";
import { buttonClass, inputClass, labelClass } from "@/components/form-styles";
import { signIn, type AuthFormState } from "@/lib/auth-actions";

/** Signs in with an email address or username, plus password. */
export const SignInForm = () => {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(signIn, {});

  return (
    <form action={formAction} className="space-y-4">
      <FormError message={state.error} />
      <div>
        <label htmlFor="identifier" className={labelClass}>
          Email or username
        </label>
        <input
          id="identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          defaultValue={state.values?.identifier}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="sign-in-password" className={labelClass}>
          Password
        </label>
        <input
          id="sign-in-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </div>
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
};
