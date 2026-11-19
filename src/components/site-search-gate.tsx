import { Suspense } from "react";

import { SiteSearch, SiteSearchFallback } from "@/components/site-search";

export function SiteSearchGate({ variant }: { variant: "desktop" | "mobile" }) {
  return (
    <Suspense fallback={<SiteSearchFallback variant={variant} />}>
      <SiteSearch variant={variant} />
    </Suspense>
  );
}
