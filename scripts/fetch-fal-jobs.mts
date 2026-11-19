import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { eq } from "drizzle-orm";

import { client, db } from "./db.mts";
import { saveRemoteFile } from "./local-media.mts";
import { fetchCompletedClip } from "./seedance.mts";
import { videos } from "../src/lib/schema.ts";

const JOB_LOCK_PATH = path.join(process.cwd(), ".fal-jobs.json");
const REQUEST_IDS = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));

function promptOf(payload: Record<string, unknown>) {
  return String(payload.prompt ?? payload.input ?? "").toLowerCase();
}

function videoIdFor(prompt: string) {
  if (prompt.includes("feather")) {
    return "tiny-kitten-feather-duster-battle";
  }
  if (prompt.includes("cardboard") || prompt.includes("paper scrap")) {
    return "kitten-first-cardboard-fort";
  }
  return "";
}

if (REQUEST_IDS.length === 0) {
  throw new Error("Pass one or more fal request_ids. This script never submits a new job.");
}

const jobs: Record<string, { requestId: string; videoUrl?: string; videoId?: string; local?: string }> = {};
try {
  const raw = JSON.parse(await readFile(JOB_LOCK_PATH, "utf8")) as typeof jobs;
  Object.assign(jobs, raw);
} catch {
  // first lock file
}

const pulled: { requestId: string; videoId: string; local: string }[] = [];
const assigned = new Set<string>();

for (const requestId of REQUEST_IDS) {
  console.log(JSON.stringify({ step: "fetch", requestId }));
  const { videoUrl, payload } = await fetchCompletedClip(requestId);
  const prompt = promptOf(payload);
  let videoId = videoIdFor(prompt);
  if (videoId && assigned.has(videoId)) {
    videoId = `${videoId}-dup-${requestId.slice(0, 8)}`;
  }
  if (!videoId) {
    videoId = `fal-${requestId.slice(0, 12)}`;
  }
  assigned.add(videoId.replace(/-dup-.*$/, ""));
  const local = await saveRemoteFile(videoUrl, "videos", videoId, "mp4");
  jobs[requestId] = { requestId, videoUrl, videoId, local };
  const canonical = videoIdFor(prompt);
  if (canonical && !pulled.some((item) => item.videoId === canonical)) {
    const [row] = await db.select({ id: videos.id }).from(videos).where(eq(videos.id, canonical)).limit(1);
    if (row) {
      await db
        .update(videos)
        .set({ sourceUrl: local, duration: "0:06" })
        .where(eq(videos.id, canonical));
    }
    pulled.push({ requestId, videoId: canonical, local });
  } else {
    pulled.push({ requestId, videoId, local });
  }
  console.log(JSON.stringify({ step: "saved", requestId, videoId, local }));
}

await writeFile(JOB_LOCK_PATH, `${JSON.stringify(jobs, null, 2)}\n`);
console.log(JSON.stringify({ ok: true, count: pulled.length, pulled }, null, 2));
await client.end({ timeout: 5 });
