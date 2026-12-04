import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import CheckOutButton from "@/components/check-out-button";
import { linkClass } from "@/components/form-styles";
import { findCheckedOut } from "@/lib/repositories/poem-repository";
import { getCurrentUser } from "@/lib/session";
import { ContinueForm, NewPoemForm } from "./line-forms";

export const metadata: Metadata = {
  title: "Write · Exquisite Corpus",
};

type SearchParams = PageProps<"/poems/write">["searchParams"];

/**
 * Continues the poem this user has checked out. Checking out happens in a
 * Server Action (the "Add to a poem" button), never on page load, so this
 * page only reads.
 */
const ContinuePoem = async ({ userId, timedOut }: { userId: string; timedOut: boolean }) => {
  const poem = await findCheckedOut(userId);

  if (!poem) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold text-stone-900">
          {timedOut ? "Time's up" : "Add to a poem"}
        </h1>
        <p className="text-stone-600">
          {timedOut
            ? "Your 5 minutes ran out, so the poem went back for someone else to continue."
            : "You don't have a poem to continue right now."}
        </p>
        <CheckOutButton label={timedOut ? "Add to another poem" : "Add to a poem"} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-stone-900">Add a line</h1>
      {/* The key resets the form and timer if a different poem is checked out. */}
      <ContinueForm
        key={poem.id}
        poemId={poem.id}
        lastLine={poem.lastLine}
        secondsLeft={poem.secondsLeft}
      />
    </div>
  );
};

const WriteContent = async ({ searchParams }: { searchParams: SearchParams }) => {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { mode, timeout } = await searchParams;
  if (mode === "continue") {
    return <ContinuePoem userId={user.id} timedOut={timeout === "1"} />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-stone-900">Start a poem</h1>
      <p className="text-stone-600">
        Write the first line. The next person will see only your line when they add theirs.
      </p>
      <NewPoemForm />
    </div>
  );
};

const WritePage = ({ searchParams }: PageProps<"/poems/write">) => (
  <div className="space-y-8">
    <Link href="/" className={`text-sm ${linkClass}`}>
      ← Home
    </Link>
    <Suspense fallback={<p className="text-stone-500">Loading…</p>}>
      <WriteContent searchParams={searchParams} />
    </Suspense>
  </div>
);

export default WritePage;
