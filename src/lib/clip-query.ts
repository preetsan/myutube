export function clipQueryEnabled() {
  const flag = (process.env.CLIP_QUERY_EMBED ?? "").trim();
  if (flag === "1") {
    return true;
  }
  if (flag === "0") {
    return false;
  }
  return process.env.VERCEL !== "1";
}
