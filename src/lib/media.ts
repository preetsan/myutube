export const MEDIA_PREFIX = "/media";

export function isRemoteUrl(src: string) {
  return src.startsWith("https://") || src.startsWith("http://");
}

export function isMediaSrc(src: string) {
  const value = src.trim();
  return isRemoteUrl(value) || value.startsWith(`${MEDIA_PREFIX}/`);
}
