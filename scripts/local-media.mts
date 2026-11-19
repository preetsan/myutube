import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { isRemoteUrl, MEDIA_PREFIX } from "../src/lib/media.ts";

export type MediaKind = "avatars" | "banners" | "thumbs" | "videos" | "catalog";

function extensionFrom(url: string, contentType: string, fallback: string) {
  let fromPath = "";
  try {
    fromPath = path.extname(new URL(url).pathname).replace(".", "").toLowerCase();
  } catch {
    fromPath = "";
  }
  if (fromPath && /^[a-z0-9]{2,5}$/.test(fromPath)) {
    return fromPath === "jpeg" ? "jpg" : fromPath;
  }
  if (contentType.includes("mp4")) {
    return "mp4";
  }
  if (contentType.includes("webm")) {
    return "webm";
  }
  if (contentType.includes("webp")) {
    return "webp";
  }
  if (contentType.includes("png")) {
    return "png";
  }
  if (contentType.includes("jpeg") || contentType.includes("jpg")) {
    return "jpg";
  }
  return fallback;
}

export function publicMediaPath(kind: MediaKind, fileName: string) {
  return path.join(process.cwd(), "public", "media", kind, fileName);
}

export async function saveRemoteFile(
  url: string,
  kind: MediaKind,
  id: string,
  fallbackExt: string,
) {
  if (!url.trim() || !isRemoteUrl(url)) {
    return url.trim();
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Download failed (${response.status}) for ${url}`);
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  const contentType = response.headers.get("content-type") ?? "";
  const ext = extensionFrom(url, contentType, fallbackExt);
  const fileName = `${id.replace(/[^a-zA-Z0-9_-]+/g, "-")}.${ext}`;
  const dest = publicMediaPath(kind, fileName);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, bytes);
  return `${MEDIA_PREFIX}/${kind}/${fileName}`;
}
