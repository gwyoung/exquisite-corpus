import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { linkClass } from "@/components/form-styles";
import { WriteContent } from "./WriteContent";

export const metadata: Metadata = {
  title: "Write · Exquisite Corpus",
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
