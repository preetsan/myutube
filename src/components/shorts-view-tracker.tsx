"use client";

import { useEffect } from "react";

import { recordVideoView } from "@/app/view-actions";

export function ShortsViewTracker({ videoId }: { videoId: string }) {
  useEffect(() => {
    const node = document.getElementById(`short-${videoId}`);
    if (!node) {
      return;
    }
    let counted = false;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.6);
        if (!visible || counted) {
          return;
        }
        counted = true;
        void recordVideoView(videoId);
      },
      { threshold: [0.6] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [videoId]);

  return null;
}
