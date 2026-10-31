export const CAT_PHOTOS = [
  "photo-1514888286974-6c03e2ca1dba",
  "photo-1574158622682-e40e69881006",
  "photo-1595433707802-6b2626ef1c91",
  "photo-1519052537078-e6302a14975e",
  "photo-1543852786-1cf6624bdc87",
  "photo-1526336024174-e58f5cdd8e13",
  "photo-1589883661923-6476cb0ae9f2",
  "photo-1596854407944-bf87f6fdd49e",
  "photo-1533738363-b7f9aef128ce",
  "photo-1573865526739-10659fec78a5",
  "photo-1511044567668-c4aa0d20da31",
  "photo-1513360371669-4adf3dd7dff8",
  "photo-1574158622682-e40e69881006",
  "photo-1495360010541-f48722b34f7d",
  "photo-1472491235688-bdc81a63246e",
  "photo-1518791841217-8f162f1e1131",
] as const;

export function unsplash(photoId: string, size: string) {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&${size}&q=80`;
}

export function formatCount(n: number) {
  if (n >= 1_000_000) {
    const value = n / 1_000_000;
    const text = value >= 10 ? value.toFixed(0) : value.toFixed(1).replace(/\.0$/, "");
    return `${text}M`;
  }
  if (n >= 1_000) {
    const value = n / 1_000;
    const text = value >= 10 ? value.toFixed(0) : value.toFixed(1).replace(/\.0$/, "");
    return `${text}K`;
  }
  return String(n);
}

export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
