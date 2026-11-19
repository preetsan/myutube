import "server-only";

import { clipQueryEnabled } from "./clip-query";
import { CLIP_DIMENSIONS } from "./schema";

export const CLIP_MODEL_ID = "Xenova/clip-vit-base-patch32";

type TensorLike = { data: ArrayLike<number> };

type ClipTextRuntime = {
  textModel: (inputs: unknown) => Promise<{ text_embeds: TensorLike }>;
  tokenizer: (text: string | string[], options?: Record<string, unknown>) => unknown;
};

const globalClip = globalThis as typeof globalThis & {
  __myutubeClipText?: ClipTextRuntime | Promise<ClipTextRuntime>;
};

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

async function loadClipText() {
  if (globalClip.__myutubeClipText instanceof Promise) {
    return globalClip.__myutubeClipText;
  }
  if (globalClip.__myutubeClipText) {
    return globalClip.__myutubeClipText;
  }
  globalClip.__myutubeClipText = (async () => {
    const transformers = await import("@huggingface/transformers");
    const [textModel, tokenizer] = await Promise.all([
      transformers.CLIPTextModelWithProjection.from_pretrained(CLIP_MODEL_ID),
      transformers.AutoTokenizer.from_pretrained(CLIP_MODEL_ID),
    ]);
    const runtime: ClipTextRuntime = {
      textModel: textModel as ClipTextRuntime["textModel"],
      tokenizer: tokenizer as ClipTextRuntime["tokenizer"],
    };
    globalClip.__myutubeClipText = runtime;
    return runtime;
  })();
  return globalClip.__myutubeClipText;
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
  if (!clipQueryEnabled()) {
    throw new Error("CLIP query embedding is disabled on this host");
  }
  const clip = await loadClipText();
  const inputs = clip.tokenizer(text.trim() || " ", { padding: true, truncation: true });
  const { text_embeds } = await clip.textModel(inputs);
  return l2Normalize(text_embeds.data);
}
