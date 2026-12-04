"use client";

import { useActionState, useState, type FormEvent } from "react";
import { FormError } from "@/components/FormError";
import { buttonClass, inputClass, labelClass } from "@/components/form-styles";
import { RequirementList } from "@/components/RequirementList";
import { signUp, type AuthFormState } from "@/lib/auth-actions";
import {
  allMet,
  PASSWORD_MAX_LENGTH,
  passwordRequirements,
  USERNAME_MAX_LENGTH,
  usernameRequirements,
} from "@/lib/utils/validation";

/** Creates an account, with live checklists for the username and password rules. */
export const SignUpForm = () => {
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(signUp, {});
  // Username and password are controlled so their requirements can update as
  // the user types (and so they survive React resetting the form on submit).
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [attempted, setAttempted] = useState(false);

  const usernameReqs = usernameRequirements(username);
  const passwordReqs = passwordRequirements(password);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!allMet(usernameReqs) || !allMet(passwordReqs)) {
      event.preventDefault();
      setAttempted(true);
    }
  };

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormError message={state.error} />
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.values?.email}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="username" className={labelClass}>
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={USERNAME_MAX_LENGTH}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          aria-describedby="username-requirements"
          aria-invalid={attempted && !allMet(usernameReqs)}
          className={inputClass}
        />
        <RequirementList
          id="username-requirements"
          requirements={usernameReqs}
          showErrors={attempted}
        />
      </div>
      <div>
        <label htmlFor="sign-up-password" className={labelClass}>
          Password
        </label>
        <input
          id="sign-up-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          maxLength={PASSWORD_MAX_LENGTH}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-describedby="password-requirements"
          aria-invalid={attempted && !allMet(passwordReqs)}
          className={inputClass}
        />
        <RequirementList
          id="password-requirements"
          requirements={passwordReqs}
          showErrors={attempted}
        />
      </div>
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
};
