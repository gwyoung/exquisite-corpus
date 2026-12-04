import Link from "next/link";
import { CheckOutButton } from "@/components/CheckOutButton";
import { buttonClass, linkClass } from "@/components/form-styles";
import { signOut } from "@/lib/auth-actions";
import type { Done } from "@/lib/poem-actions";
import { getCurrentUser } from "@/lib/session";

const confirmations: Record<Done, string> = {
  started: "Your poem is started! Someone else will write the next line.",
  added: "Your line was added. Thanks for writing!",
  completed: "You finished the poem!",
};

const isDone = (value: unknown): value is Done =>
  typeof value === "string" && Object.hasOwn(confirmations, value);

/** The signed-in home page, or a sign-in link. */
export const HomeContent = async ({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) => {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <Link href="/login" className={linkClass}>
        Sign in or create an account
      </Link>
    );
  }

  const { done } = await searchParams;

  return (
    <div className="space-y-8">
      {isDone(done) && (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          {confirmations[done]}
        </p>
      )}
      <div className="space-y-3">
        <Link href="/poems/write?mode=new" className={`block text-center ${buttonClass}`}>
          Start a poem
        </Link>
        <CheckOutButton />
      </div>
      <div className="flex items-center justify-between border-t border-stone-200 pt-4">
        <p className="text-sm text-stone-600">
          Signed in as <span className="font-medium text-stone-900">@{user.handle}</span>
        </p>
        <form action={signOut}>
          <button type="submit" className={`text-sm ${linkClass}`}>
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
};
