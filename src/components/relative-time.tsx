"use client";

import { useEffect, useState } from "react";

import { formatUploadedAgo } from "@/lib/format";

export function RelativeTime({
  at,
  fallback = "",
}: {
  at?: string;
  fallback?: string;
}) {
  const [label, setLabel] = useState(() => (at ? formatUploadedAgo(at) : fallback));
  useEffect(() => {
    if (at) {
      setLabel(formatUploadedAgo(at));
    }
  }, [at]);
  return <span suppressHydrationWarning>{label || fallback}</span>;
}
