import { createHash, createHmac } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

import { eq } from "drizzle-orm";

import { MEDIA_PREFIX } from "../src/lib/media.ts";
import { channels, users, videos } from "../src/lib/schema.ts";
import { client, db } from "./db.mts";

const accountId = (process.env.R2_ACCOUNT_ID ?? "").trim();
const accessKey = (process.env.R2_ACCESS_KEY_ID ?? "").trim();
const secretKey = (process.env.R2_SECRET_ACCESS_KEY ?? "").trim();
const bucket = (process.env.R2_BUCKET ?? "").trim();
const publicBase = (process.env.R2_PUBLIC_BASE_URL ?? "").trim().replace(/\/$/, "");
const dryRun = process.argv.includes("--dry-run");

if (!accountId || !accessKey || !secretKey || !bucket || !publicBase) {
  console.error(
    JSON.stringify({
      ok: false,
      error:
        "Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, and R2_PUBLIC_BASE_URL",
    }),
  );
  process.exit(1);
}

const mediaRoot = path.join(process.cwd(), "public", "media");
const host = `${accountId}.r2.cloudflarestorage.com`;
const region = "auto";
const service = "s3";

function hmac(key: Buffer | string, value: string) {
  return createHmac("sha256", key).update(value, "utf8").digest();
}

function hashHex(value: Buffer | string) {
  return createHash("sha256").update(value).digest("hex");
}

function rfc3986(value: string) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}

async function walk(dir: string, prefix = ""): Promise<string[]> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files: string[] = [];
  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full, relative)));
    } else if (entry.isFile() && entry.name !== ".gitkeep") {
      files.push(relative.replaceAll("\\", "/"));
    }
  }
  return files;
}

function contentTypeFor(filePath: string) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".mp4") {
    return "video/mp4";
  }
  if (ext === ".webm") {
    return "video/webm";
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    return "image/jpeg";
  }
  if (ext === ".png") {
    return "image/png";
  }
  if (ext === ".webp") {
    return "image/webp";
  }
  return "application/octet-stream";
}

async function putObject(key: string, body: Buffer, contentType: string) {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = hashHex(body);
  const canonicalUri = `/${bucket}/${key.split("/").map(rfc3986).join("/")}`;
  const canonicalHeaders = `content-type:${contentType}\nhost:${host}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = ["PUT", canonicalUri, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", amzDate, credentialScope, hashHex(canonicalRequest)].join("\n");
  const signingKey = hmac(hmac(hmac(hmac(`AWS4${secretKey}`, dateStamp), region), service), "aws4_request");
  const signature = createHmac("sha256", signingKey).update(stringToSign, "utf8").digest("hex");
  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  const response = await fetch(`https://${host}${canonicalUri}`, {
    method: "PUT",
    headers: {
      Authorization: authorization,
      "Content-Type": contentType,
      Host: host,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
    },
    body: new Uint8Array(body),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 400);
    throw new Error(`R2 PUT ${key} failed (${response.status}): ${detail}`);
  }
}

function rewriteLocalMedia(value: string) {
  const trimmed = value.trim();
  if (!trimmed.startsWith(`${MEDIA_PREFIX}/`)) {
    return trimmed;
  }
  return `${publicBase}${trimmed.slice(MEDIA_PREFIX.length)}`;
}

const files = await walk(mediaRoot);
const uploaded: string[] = [];

for (const relative of files) {
  const full = path.join(mediaRoot, relative);
  const info = await stat(full);
  if (!info.isFile()) {
    continue;
  }
  if (!dryRun) {
    const body = await readFile(full);
    await putObject(relative.replaceAll("\\", "/"), body, contentTypeFor(full));
  }
  uploaded.push(relative.replaceAll("\\", "/"));
}

if (!dryRun) {
  const videoRows = await db
    .select({ id: videos.id, thumbnail: videos.thumbnail, sourceUrl: videos.sourceUrl })
    .from(videos);
  for (const row of videoRows) {
    const thumbnail = rewriteLocalMedia(row.thumbnail);
    const sourceUrl = rewriteLocalMedia(row.sourceUrl);
    if (thumbnail === row.thumbnail && sourceUrl === row.sourceUrl) {
      continue;
    }
    await db.update(videos).set({ thumbnail, sourceUrl }).where(eq(videos.id, row.id));
  }

  const channelRows = await db
    .select({ id: channels.id, avatar: channels.avatar, banner: channels.banner })
    .from(channels);
  for (const row of channelRows) {
    const avatar = rewriteLocalMedia(row.avatar);
    const banner = rewriteLocalMedia(row.banner);
    if (avatar === row.avatar && banner === row.banner) {
      continue;
    }
    await db.update(channels).set({ avatar, banner }).where(eq(channels.id, row.id));
  }

  const userRows = await db.select({ id: users.id, avatar: users.avatar }).from(users);
  for (const row of userRows) {
    const avatar = rewriteLocalMedia(row.avatar);
    if (avatar === row.avatar) {
      continue;
    }
    await db.update(users).set({ avatar }).where(eq(users.id, row.id));
  }
}

console.log(
  JSON.stringify(
    {
      dryRun,
      bucket,
      publicBase,
      uploaded: uploaded.length,
      files: uploaded,
    },
    null,
    2,
  ),
);

await client.end({ timeout: 5 });
