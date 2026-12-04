import Link from "next/link";
import { linkClass } from "@/components/form-styles";

const PoemNotFound = () => (
  <div className="space-y-4">
    <h1 className="text-2xl font-semibold text-stone-900">Poem not found</h1>
    <p className="text-stone-600">
      This poem doesn&apos;t exist, or it isn&apos;t finished yet. Poems can only be read once
      they&apos;re complete.
    </p>
    <Link href="/" className={linkClass}>
      Go home
    </Link>
  </div>
);

export default PoemNotFound;
