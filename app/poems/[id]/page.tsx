import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { linkClass } from "@/components/form-styles";
import { PoemContent } from "./PoemContent";

export const metadata: Metadata = {
  title: "Poem · Exquisite Corpus",
};

/** A completed poem. Public: no sign-in needed. */
const PoemPage = ({ params, searchParams }: PageProps<"/poems/[id]">) => (
  <div className="space-y-8">
    <Link href="/" className={`text-sm ${linkClass}`}>
      ← Home
    </Link>
    <Suspense fallback={<p className="text-stone-500">Loading…</p>}>
      <PoemContent params={params} searchParams={searchParams} />
    </Suspense>
  </div>
);

export default PoemPage;
