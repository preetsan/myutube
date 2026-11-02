import path from "node:path";

import { CLIP_DIMENSIONS } from "../src/lib/schema.ts";

const MODEL_ID = "Xenova/clip-vit-base-patch32";

type TensorLike = { data: ArrayLike<number> };

type ClipRuntime = {
  textModel: (inputs: unknown) => Promise<{ text_embeds: TensorLike }>;
  visionModel: (inputs: unknown) => Promise<{ image_embeds: TensorLike }>;
  tokenizer: (text: string | string[], options?: Record<string, unknown>) => unknown;
  processor: (image: unknown) => Promise<unknown>;
  loadImage: (source: string) => Promise<unknown>;
};

let runtime: ClipRuntime | undefined;

function resolveMediaPath(source: string) {
  const value = source.trim();
  if (value.startsWith("/media/")) {
    return path.join(process.cwd(), "public", value.slice(1));
  }
  return value;
}

function l2Normalize(data: ArrayLike<number>) {
  const values = Array.from(data, (value) => Number(value));
  const embedding = values.length === CLIP_DIMENSIONS ? values : values.slice(0, CLIP_DIMENSIONS);
  if (embedding.length !== CLIP_DIMENSIONS) {
    throw new Error(`CLIP embedding length ${values.length} does not match ${CLIP_DIMENSIONS}`);
  }
  let sum = 0;
  for (const value of embedding) {
    sum += value * value;
  }
  const scale = Math.sqrt(sum) || 1;
  return embedding.map((value) => value / scale);
}

async function loadClip() {
  if (runtime) {
    return runtime;
  }
  const transformers = await import("@huggingface/transformers");
  const [textModel, visionModel, tokenizer, processor] = await Promise.all([
    transformers.CLIPTextModelWithProjection.from_pretrained(MODEL_ID),
    transformers.CLIPVisionModelWithProjection.from_pretrained(MODEL_ID),
    transformers.AutoTokenizer.from_pretrained(MODEL_ID),
    transformers.AutoProcessor.from_pretrained(MODEL_ID),
  ]);
  runtime = {
    textModel: textModel as ClipRuntime["textModel"],
    visionModel: visionModel as ClipRuntime["visionModel"],
    tokenizer: tokenizer as ClipRuntime["tokenizer"],
    processor: processor as ClipRuntime["processor"],
    loadImage: transformers.load_image,
  };
  return runtime;
}

export function vectorLiteral(values: number[]) {
  if (values.length !== CLIP_DIMENSIONS) {
    throw new Error(`Expected ${CLIP_DIMENSIONS} dimensions, got ${values.length}`);
  }
  const body = values
    .map((value) => {
      if (!Number.isFinite(value)) {
        throw new Error("CLIP embedding contained a non-finite value");
      }
      return value.toExponential(8);
    })
    .join(",");
  return `'[${body}]'::vector`;
}

export async function embedClipText(text: string) {
  const clip = await loadClip();
  const inputs = clip.tokenizer(text.trim() || " ", { padding: true, truncation: true });
  const { text_embeds } = await clip.textModel(inputs);
  return l2Normalize(text_embeds.data);
}

export async function embedClipImage(source: string) {
  const clip = await loadClip();
  const image = await clip.loadImage(resolveMediaPath(source));
  const inputs = await clip.processor(image);
  const { image_embeds } = await clip.visionModel(inputs);
  return l2Normalize(image_embeds.data);
}

export async function embedVideoClip(input: {
  title: string;
  description: string;
  thumbnail: string;
}) {
  const [titleEmbedding, descriptionEmbedding, thumbnailEmbedding] = await Promise.all([
    embedClipText(input.title),
    embedClipText(input.description || input.title),
    embedClipImage(input.thumbnail),
  ]);
  return { titleEmbedding, descriptionEmbedding, thumbnailEmbedding };
}
