export const SITE_GATE_COOKIE = "myutube_gate";

export function sitePassword() {
  return (process.env.SITE_PASSWORD ?? "").trim();
}

export async function siteGateToken(password: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
