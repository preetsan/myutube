"use client";

import { useEffect } from "react";

import { recordVideoView } from "@/app/view-actions";

export function RecordView({ videoId }: { videoId: string }) {
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (!cancelled) {
        void recordVideoView(videoId);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [videoId]);

  return null;
}
