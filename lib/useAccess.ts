"use client";

import { useEffect, useState } from "react";
import { getOrCreateSession } from "@/lib/session";

export function useAccess() {
  const [hasFullAccess, setHasFullAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { sessionId } = getOrCreateSession();
    if (!sessionId) return;

    fetch(`/api/access?session_id=${encodeURIComponent(sessionId)}`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((j) => setHasFullAccess(j.unlocked === true))
      .finally(() => setLoading(false));
  }, []);

  return { hasFullAccess, loading };
}
