"use server";

import { incrementVideoView } from "@/lib/queries";

export async function recordVideoView(videoId: string) {
  const id = videoId.trim();
  if (!id) {
    return;
  }
  await incrementVideoView(id);
}
