import { Suspense } from "react";

import { AppChrome } from "@/components/app-chrome";
import { SiteSearchGate } from "@/components/site-search-gate";
import { FALLBACK_CURRENT_USER } from "@/lib/constants";
import { getCurrentUser, getSidebarChannels } from "@/lib/queries";

function searchSlots() {
  return {
    desktopSearch: <SiteSearchGate variant="desktop" />,
    mobileSearch: <SiteSearchGate variant="mobile" />,
  };
}

async function AppChromeFromDb({ children }: { children: React.ReactNode }) {
  const currentUser = await getCurrentUser();
  const sidebarChannels = await getSidebarChannels();
  return (
    <AppChrome sidebarChannels={sidebarChannels} currentUser={currentUser} {...searchSlots()}>
      {children}
    </AppChrome>
  );
}

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense
      fallback={
        <AppChrome sidebarChannels={[]} currentUser={FALLBACK_CURRENT_USER} {...searchSlots()}>
          {children}
        </AppChrome>
      }
    >
      <AppChromeFromDb>{children}</AppChromeFromDb>
    </Suspense>
  );
}
