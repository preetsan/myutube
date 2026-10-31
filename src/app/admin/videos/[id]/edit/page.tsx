import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/admin-table";
import { VideoForm } from "@/components/admin/entity-forms";
import { getVideoRecord, listChannelOptions } from "@/lib/admin";

export const metadata: Metadata = { title: "Edit video" };

async function EditVideoFromDb({ params }: PageProps<"/admin/videos/[id]/edit">) {
  const { id } = await params;
  const [video, channels] = await Promise.all([getVideoRecord(id), listChannelOptions()]);
  if (!video) {
    notFound();
  }
  return (
    <div>
      <PageHeader title={`Edit ${video.title}`} description={`Id: ${video.id}`} />
      <VideoForm
        video={video}
        channels={channels.map((channel) => ({ value: channel.id, label: channel.name }))}
      />
    </div>
  );
}

export default function EditVideoPage(props: PageProps<"/admin/videos/[id]/edit">) {
  return (
    <Suspense>
      <EditVideoFromDb {...props} />
    </Suspense>
  );
}
