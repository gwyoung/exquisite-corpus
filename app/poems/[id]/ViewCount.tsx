"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import { recordView } from "@/lib/poem-actions";

/**
 * Shows the view count and records this view once the page has loaded in the
 * browser. Recording here rather than while rendering keeps link prefetches
 * from counting as views.
 */
export const ViewCount = ({ poemId, initialCount }: { poemId: string; initialCount: number }) => {
  const [count, setCount] = useState(initialCount);
  // In development React runs effects twice; this keeps it to one view.
  const recorded = useRef(false);

  useEffect(() => {
    if (recorded.current) return;
    recorded.current = true;
    startTransition(async () => {
      const newCount = await recordView(poemId);
      setCount(newCount);
    });
  }, [poemId]);

  return (
    <span>
      {count} {count === 1 ? "view" : "views"}
    </span>
  );
};
