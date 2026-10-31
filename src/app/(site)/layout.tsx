import { Suspense } from "react";

import { AppChrome } from "@/components/app-chrome";
import { FALLBACK_CURRENT_USER } from "@/lib/constants";
import { getCurrentUser, getSidebarChannels } from "@/lib/queries";

async function AppChromeFromDb({ children }: { children: React.ReactNode }) {
  const sidebarChannels = await getSidebarChannels();
  const currentUser = await getCurrentUser();
  return (
    <AppChrome sidebarChannels={sidebarChannels} currentUser={currentUser}>
      {children}
    </AppChrome>
  );
}

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense
      fallback={
        <AppChrome sidebarChannels={[]} currentUser={FALLBACK_CURRENT_USER}>
          {children}
        </AppChrome>
      }
    >
      <AppChromeFromDb>{children}</AppChromeFromDb>
    </Suspense>
  );
}
