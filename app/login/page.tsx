import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForms } from "./AuthForms";
import { RedirectIfSignedIn } from "./RedirectIfSignedIn";

export const metadata: Metadata = {
  title: "Sign in · Exquisite Corpus",
};

const LoginPage = () => (
  <>
    {/* Reads the session, so it sits behind its own boundary; the forms
        themselves are static and render immediately. */}
    <Suspense fallback={null}>
      <RedirectIfSignedIn />
    </Suspense>
    <AuthForms />
  </>
);

export default LoginPage;
