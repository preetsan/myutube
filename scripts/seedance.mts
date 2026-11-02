export const SEEDANCE_MODEL = "bytedance/seedance-2.0/fast/image-to-video";
const RUN_URL = `https://fal.run/${SEEDANCE_MODEL}`;
const QUEUE_URL = `https://queue.fal.run/${SEEDANCE_MODEL}`;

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
  for (let attempt = 0; attempt < 60; attempt += 1) {
    await sleep(5000);
    const statusResponse = await fetch(`${QUEUE_URL}/requests/${encodeURIComponent(requestId)}/status`, {
      headers: headers(),
    });
    if (statusResponse.status === 405) {
      const resultResponse = await fetch(`${QUEUE_URL}/requests/${encodeURIComponent(requestId)}`, {
        headers: headers(),
      });
      if (resultResponse.ok) {
        const result = await readJson(resultResponse);
        const url = videoUrlFrom(result);
        if (url) {
          return url;
        }
      }
      continue;
    }
    const status = await readJson(statusResponse);
    const state = String(status.status ?? "");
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

export async function generateClip(script: string, imageUrl: string) {
  const body = JSON.stringify({
    prompt: script,
    image_url: imageUrl,
    duration: "6",
    resolution: "720p",
    aspect_ratio: "16:9",
    generate_audio: true,
  });
  const submit = await fetch(RUN_URL, {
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
    return immediate;
  }
  const requestId = String(submitted.request_id ?? submitted.requestId ?? "");
  if (!requestId) {
    throw new Error(
      `Seedance did not return a request id or video URL: ${JSON.stringify(submitted).slice(0, 400)}`,
    );
  }
  return pollResult(requestId);
}
