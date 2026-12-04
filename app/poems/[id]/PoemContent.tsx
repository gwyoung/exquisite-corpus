import Link from "next/link";
import { notFound } from "next/navigation";
import { linkClass } from "@/components/form-styles";
import { isFavorited } from "@/lib/repositories/favorite-repository";
import { findCompletedById } from "@/lib/repositories/poem-repository";
import { getCurrentUser } from "@/lib/session";
import { FavoriteButton } from "./FavoriteButton";
import { ViewCount } from "./ViewCount";

/**
 * The poem's lines, with the viewer's own highlighted, plus its view and
 * favorite counts. In-progress and unknown poems are a 404.
 */
export const PoemContent = async ({
  params,
  searchParams,
}: {
  params: PageProps<"/poems/[id]">["params"];
  searchParams: PageProps<"/poems/[id]">["searchParams"];
}) => {
  const [{ id }, { finished }, user] = await Promise.all([
    params,
    searchParams,
    getCurrentUser(),
  ]);

  const poem = await findCompletedById(id, user?.id);
  if (!poem) notFound();

  const favorited = user ? await isFavorited(user.id, poem.id) : false;
  const wroteAny = poem.lines.some((line) => line.isMine);

  return (
    <article className="space-y-6">
      {finished === "1" && wroteAny && (
        <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          You finished the poem! Here it is in full.
        </p>
      )}
      <h1 className="sr-only">Poem</h1>
      <ol className="space-y-2 text-lg leading-relaxed text-stone-900">
        {poem.lines.map((line) => (
          <li
            key={line.id}
            className={line.isMine ? "-mx-2 rounded bg-amber-100 px-2" : undefined}
          >
            {line.text}
            {line.isMine && <span className="sr-only"> (your line)</span>}
          </li>
        ))}
      </ol>
      {wroteAny && (
        <p className="text-sm text-stone-600">
          <span aria-hidden="true" className="mr-1.5 inline-block size-3 rounded-sm bg-amber-100 align-middle" />
          Your lines are highlighted.
        </p>
      )}
      <div className="flex items-center justify-between border-t border-stone-200 pt-4 text-sm text-stone-600">
        <ViewCount poemId={poem.id} initialCount={poem.viewCount} />
        {user ? (
          <FavoriteButton
            poemId={poem.id}
            initialState={{ favorited, favoriteCount: poem.favoriteCount }}
          />
        ) : (
          <span>
            {poem.favoriteCount} {poem.favoriteCount === 1 ? "favorite" : "favorites"} ·{" "}
            <Link href="/login" className={linkClass}>
              Sign in to favorite
            </Link>
          </span>
        )}
      </div>
    </article>
  );
};
