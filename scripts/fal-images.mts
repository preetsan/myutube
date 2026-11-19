export const SEEDREAM_URL = "https://fal.run/bytedance/seedream/v5/lite/text-to-image";
export const SEEDREAM_MODEL = "bytedance/seedream/v5/lite/text-to-image";

export function falKey() {
  const key = (process.env.FAL_KEY ?? process.env.FAL_API_KEY ?? "")
    .trim()
    .replace(/^["']|["']$/g, "");
  if (!key) {
    throw new Error("FAL_KEY is not set in the environment file");
  }
  return key;
}

export async function generateThumbnail(
  prompt: string,
  imageSize: string | { width: number; height: number } = "landscape_16_9",
) {
  const response = await fetch(SEEDREAM_URL, {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey()}`,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(120_000),
    body: JSON.stringify({
      prompt,
      image_size: imageSize,
      num_images: 1,
      max_images: 1,
      sequential_image_generation: "disabled",
      output_format: "jpeg",
    }),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 300);
    throw new Error(`Seedream request failed (${response.status}): ${detail}`);
  }
  const payload = (await response.json()) as { images?: { url?: string }[] };
  const url = payload.images?.[0]?.url;
  if (!url) {
    throw new Error("Seedream returned no image URL");
  }
  return url;
}
