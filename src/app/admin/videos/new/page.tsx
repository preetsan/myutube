import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/admin-table";
import { VideoForm } from "@/components/admin/entity-forms";
import { listChannelOptions } from "@/lib/admin";

export const metadata: Metadata = { title: "New video" };

async function NewVideoFromDb() {
  const channels = await listChannelOptions();
  return (
    <div>
      <PageHeader title="New video" />
      <VideoForm
        channels={channels.map((channel) => ({ value: channel.id, label: channel.name }))}
      />
    </div>
  );
}

export default function NewVideoPage() {
  return (
    <Suspense>
      <NewVideoFromDb />
    </Suspense>
  );
}
