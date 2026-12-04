"use client";

import { useState } from "react";
import { linkClass } from "@/components/form-styles";
import { SignInForm } from "./SignInForm";
import { SignUpForm } from "./SignUpForm";

type Mode = "sign-in" | "sign-up";

/** Sign-in and sign-up forms with a toggle between them. */
export const AuthForms = () => {
  const [mode, setMode] = useState<Mode>("sign-in");
  const isSignIn = mode === "sign-in";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-stone-900">
        {isSignIn ? "Sign in" : "Create an account"}
      </h1>
      {isSignIn ? <SignInForm /> : <SignUpForm />}
      <p className="text-center text-sm text-stone-600">
        {isSignIn ? "New here?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => setMode(isSignIn ? "sign-up" : "sign-in")}
          className={linkClass}
        >
          {isSignIn ? "Create an account" : "Sign in"}
        </button>
      </p>
    </div>
  );
};
