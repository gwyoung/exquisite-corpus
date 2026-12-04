import { CheckOutButton } from "@/components/CheckOutButton";
import { findCheckedOut } from "@/lib/repositories/poem-repository";
import { ContinueForm } from "./ContinueForm";

/**
 * Continues the poem this user has checked out. Checking out happens in a
 * Server Action (the "Add to a poem" button), never on page load, so this
 * page only reads.
 */
export const ContinuePoem = async ({ userId, timedOut }: { userId: string; timedOut: boolean }) => {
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
