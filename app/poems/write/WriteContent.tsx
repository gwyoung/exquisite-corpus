import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { ContinuePoem } from "./ContinuePoem";
import { NewPoemForm } from "./NewPoemForm";

/** Picks the form for ?mode=new or ?mode=continue. Requires sign-in. */
export const WriteContent = async ({
  searchParams,
}: {
  searchParams: PageProps<"/poems/write">["searchParams"];
}) => {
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
