"use client";

import { useState, useTransition } from "react";
import { setFavorite, type FavoriteState } from "@/lib/poem-actions";

/** Toggles a favorite, updating immediately and then confirming with the server. */
export const FavoriteButton = ({
  poemId,
  initialState,
}: {
  poemId: string;
  initialState: FavoriteState;
}) => {
  const [state, setState] = useState(initialState);
  const [pending, startTransition] = useTransition();

  const toggle = () => {
    const favorite = !state.favorited;
    setState({
      favorited: favorite,
      favoriteCount: state.favoriteCount + (favorite ? 1 : -1),
    });
    startTransition(async () => {
      const confirmed = await setFavorite(poemId, favorite);
      if (confirmed) setState(confirmed);
    });
  };

  const { favorited, favoriteCount } = state;
  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={favorited}
      className="flex items-center gap-1.5 rounded-md px-2 py-1 hover:bg-stone-100 disabled:opacity-60"
    >
      <span aria-hidden="true" className={favorited ? "text-red-600" : "text-stone-400"}>
        {favorited ? "♥" : "♡"}
      </span>
      {favoriteCount} {favoriteCount === 1 ? "favorite" : "favorites"}
      <span className="sr-only">{favorited ? " (remove from favorites)" : " (add to favorites)"}</span>
    </button>
  );
};
