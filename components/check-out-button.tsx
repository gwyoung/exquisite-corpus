"use client";

import Link from "next/link";
import { useActionState } from "react";
import { secondaryButtonClass, linkClass } from "@/components/form-styles";
import { checkOutPoem, type CheckOutState } from "@/lib/poem-actions";

/**
 * Checks out a random poem to continue. It's a form rather than a link, so
 * prefetching can't lock a poem nobody asked for.
 */
const CheckOutButton = ({ label = "Add to a poem" }: { label?: string }) => {
  const [state, formAction, pending] = useActionState<CheckOutState>(checkOutPoem, {});

  return (
    <form action={formAction} className="space-y-2">
      <button type="submit" disabled={pending} className={secondaryButtonClass}>
        {pending ? "Finding a poem…" : label}
      </button>
      {state.noPoems && (
        <p role="status" className="text-sm text-stone-600">
          No poems are waiting for a new line right now.{" "}
          <Link href="/poems/write?mode=new" className={linkClass}>
            Start one
          </Link>
          ?
        </p>
      )}
    </form>
  );
};

export default CheckOutButton;
