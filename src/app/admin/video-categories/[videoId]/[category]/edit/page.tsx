import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/admin-table";
import { VideoCategoryForm } from "@/components/admin/entity-forms";
import { getVideoCategoryRecord, listVideoOptions } from "@/lib/admin";

export const metadata: Metadata = { title: "Edit category" };

async function EditCategoryFromDb({
  params,
}: PageProps<"/admin/video-categories/[videoId]/[category]/edit">) {
  const { videoId, category } = await params;
  const decodedCategory = decodeURIComponent(category);
  const [record, videos] = await Promise.all([
    getVideoCategoryRecord(videoId, decodedCategory),
    listVideoOptions(),
  ]);
  if (!record) {
    notFound();
  }
  return (
    <div>
      <PageHeader title="Edit video category" />
      <VideoCategoryForm
        record={record}
        videos={videos.map((video) => ({ value: video.id, label: video.title }))}
      />
    </div>
  );
}

export default function EditVideoCategoryPage(
  props: PageProps<"/admin/video-categories/[videoId]/[category]/edit">,
) {
  return (
    <Suspense>
      <EditCategoryFromDb {...props} />
    </Suspense>
  );
}
