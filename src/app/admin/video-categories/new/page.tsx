import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/admin-table";
import { VideoCategoryForm } from "@/components/admin/entity-forms";
import { listVideoOptions } from "@/lib/admin";

export const metadata: Metadata = { title: "New category" };

async function NewCategoryFromDb() {
  const videos = await listVideoOptions();
  return (
    <div>
      <PageHeader title="Add video category" />
      <VideoCategoryForm
        videos={videos.map((video) => ({ value: video.id, label: video.title }))}
      />
    </div>
  );
}

export default function NewVideoCategoryPage() {
  return (
    <Suspense>
      <NewCategoryFromDb />
    </Suspense>
  );
}
