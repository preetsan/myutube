import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const SEEDANCE_MODEL = "bytedance/seedance-2.0/fast/image-to-video";
const QUEUE_URL = `https://queue.fal.run/${SEEDANCE_MODEL}`;
const JOB_LOCK_PATH = path.join(process.cwd(), ".fal-jobs.json");

type FalJob = {
  requestId: string;
  videoUrl?: string;
};

async function loadJobs() {
  try {
    const raw = JSON.parse(await readFile(JOB_LOCK_PATH, "utf8")) as Record<string, FalJob>;
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {} as Record<string, FalJob>;
  }
}

async function saveJobs(jobs: Record<string, FalJob>) {
  await writeFile(JOB_LOCK_PATH, `${JSON.stringify(jobs, null, 2)}\n`);
}

function submitsAllowed() {
  return (process.env.FAL_SUBMIT ?? "1").trim() !== "0";
}

function falKey() {
  const key = (process.env.FAL_KEY ?? process.env.FAL_API_KEY ?? "")
    .trim()
    .replace(/^["']|["']$/g, "");
  if (!key) {
    throw new Error("FAL_KEY is not set in the environment file");
  }
  return key;
}

function headers() {
  return {
    Authorization: `Key ${falKey()}`,
    "Content-Type": "application/json",
  };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function videoUrlFrom(payload: Record<string, unknown>) {
  const video = payload.video;
  if (video && typeof video === "object") {
    return String((video as { url?: string }).url ?? "");
  }
  return "";
}

async function readJson(response: Response) {
  const text = await response.text();
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new Error(`Seedance returned non-JSON (${response.status}): ${text.slice(0, 300)}`);
  }
}

async function pollResult(requestId: string) {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    await sleep(5000);
    const resultUrl = `${QUEUE_URL}/requests/${encodeURIComponent(requestId)}`;
    const statusResponse = await fetch(`${resultUrl}/status`, {
      method: "POST",
      headers: headers(),
      signal: AbortSignal.timeout(20_000),
    });
    if (statusResponse.status === 401 || statusResponse.status === 402 || statusResponse.status === 403) {
      const detail = (await statusResponse.text()).slice(0, 400);
      throw new Error(`Seedance status ${statusResponse.status}: ${detail}`);
    }
    if (attempt % 3 === 0) {
      console.log(JSON.stringify({ step: "seedance-poll", requestId, attempt, http: statusResponse.status }));
    }
    if (statusResponse.status === 405 || statusResponse.status === 404) {
      const resultResponse = await fetch(resultUrl, {
        headers: headers(),
        signal: AbortSignal.timeout(20_000),
      });
      const result = await readJson(resultResponse);
      if (attempt % 3 === 0) {
        console.log(
          JSON.stringify({
            step: "seedance-result",
            requestId,
            http: resultResponse.status,
            keys: Object.keys(result).slice(0, 8),
          }),
        );
      }
      const url = videoUrlFrom(result);
      if (url) {
        return url;
      }
      continue;
    }
    const status = await readJson(statusResponse);
    const state = String(status.status ?? "");
    if (attempt % 3 === 0) {
      console.log(JSON.stringify({ step: "seedance-status", requestId, attempt, state }));
    }
    if (state === "COMPLETED") {
      const resultResponse = await fetch(`${QUEUE_URL}/requests/${encodeURIComponent(requestId)}`, {
        headers: headers(),
      });
      const result = await readJson(resultResponse);
      if (!resultResponse.ok) {
        throw new Error(
          `Seedance result failed (${resultResponse.status}): ${JSON.stringify(result).slice(0, 300)}`,
        );
      }
      const url = videoUrlFrom(result);
      if (!url) {
        throw new Error("Seedance returned no video URL");
      }
      return url;
    }
    if (state === "FAILED" || state === "CANCELLED") {
      throw new Error(`Seedance ${state.toLowerCase()}: ${JSON.stringify(status).slice(0, 300)}`);
    }
  }
  throw new Error("Seedance timed out waiting for the clip");
}

async function fetchRequestJson(url: string) {
  const attempts: { method: string; status: number }[] = [];
  for (const method of ["GET", "POST"] as const) {
    const response = await fetch(url, {
      method,
      headers: headers(),
      signal: AbortSignal.timeout(30_000),
    });
    attempts.push({ method, status: response.status });
    const text = await response.text();
    if (!text.trim()) {
      continue;
    }
    try {
      const payload = JSON.parse(text) as Record<string, unknown>;
      return { payload, attempts, http: response.status };
    } catch {
      continue;
    }
  }
  throw new Error(`Seedance ${url} not JSON (${JSON.stringify(attempts)})`);
}

export async function fetchCompletedClip(requestId: string) {
  const id = requestId.trim();
  if (!id) {
    throw new Error("request_id is required");
  }
  const resultUrl = `${QUEUE_URL}/requests/${encodeURIComponent(id)}`;
  const result = await fetchRequestJson(resultUrl);
  const direct = videoUrlFrom(result.payload);
  if (direct) {
    return { requestId: id, videoUrl: direct, payload: result.payload };
  }
  const status = await fetchRequestJson(`${resultUrl}/status`);
  const retry = await fetchRequestJson(resultUrl);
  const url = videoUrlFrom(retry.payload);
  if (url) {
    return { requestId: id, videoUrl: url, payload: retry.payload };
  }
  throw new Error(
    `No video for ${id} (status=${String(status.payload.status ?? "")}): ${JSON.stringify(retry.payload).slice(0, 400)}`,
  );
}

export async function generateClip(script: string, imageUrl: string, jobKey = "") {
  const key = jobKey.trim() || imageUrl.trim() || script.trim().slice(0, 80);
  const jobs = await loadJobs();
  const existing = jobs[key];
  if (existing?.videoUrl) {
    console.log(JSON.stringify({ step: "seedance-reuse", jobKey: key }));
    return existing.videoUrl;
  }
  if (existing?.requestId) {
    console.log(JSON.stringify({ step: "seedance-resume", jobKey: key, requestId: existing.requestId }));
    const url = await pollResult(existing.requestId);
    jobs[key] = { requestId: existing.requestId, videoUrl: url };
    await saveJobs(jobs);
    return url;
  }
  if (!submitsAllowed()) {
    throw new Error(
      "FAL_SUBMIT=0: refusing a new Seedance POST. Poll .fal-jobs.json or set FAL_SUBMIT=1 to pay for a new clip.",
    );
  }
  const body = JSON.stringify({
    prompt: script,
    image_url: imageUrl,
    duration: "6",
    resolution: "720p",
    aspect_ratio: "16:9",
    generate_audio: true,
  });
  const submit = await fetch(QUEUE_URL, {
    method: "POST",
    headers: headers(),
    body,
  });
  const submitted = await readJson(submit);
  if (!submit.ok) {
    throw new Error(
      `Seedance submit failed (${submit.status}): ${JSON.stringify(submitted).slice(0, 400)}`,
    );
  }
  const immediate = videoUrlFrom(submitted);
  if (immediate) {
    jobs[key] = { requestId: String(submitted.request_id ?? ""), videoUrl: immediate };
    await saveJobs(jobs);
    return immediate;
  }
  const requestId = String(submitted.request_id ?? submitted.requestId ?? "");
  if (!requestId) {
    throw new Error(
      `Seedance did not return a request id or video URL: ${JSON.stringify(submitted).slice(0, 400)}`,
    );
  }
  jobs[key] = { requestId };
  await saveJobs(jobs);
  console.log(JSON.stringify({ step: "seedance-queued", jobKey: key, requestId }));
  const url = await pollResult(requestId);
  jobs[key] = { requestId, videoUrl: url };
  await saveJobs(jobs);
  return url;
}
