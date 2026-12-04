import { Suspense } from "react";
import { HomeContent } from "./HomeContent";

// Home page. Viewing and browsing poems come later.

const Home = ({ searchParams }: PageProps<"/">) => (
  <div className="space-y-6">
    <h1 className="text-3xl font-semibold text-stone-900">Exquisite Corpus</h1>
    <p className="text-stone-600">Write poems together, one line at a time.</p>
    <Suspense fallback={<p className="text-stone-500">Loading…</p>}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  </div>
);

export default Home;
