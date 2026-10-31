import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/admin-table";
import { CommentForm } from "@/components/admin/entity-forms";
import { listUserOptions, listVideoOptions } from "@/lib/admin";

export const metadata: Metadata = { title: "New comment" };

async function NewCommentFromDb() {
  const [videos, authors] = await Promise.all([listVideoOptions(), listUserOptions()]);
  return (
    <div>
      <PageHeader title="Add comment" />
      <CommentForm
        videos={videos.map((video) => ({ value: video.id, label: video.title }))}
        authors={authors.map((user) => ({
          value: user.id,
          label: `${user.name} (${user.handle})`,
        }))}
      />
    </div>
  );
}

export default function NewCommentPage() {
  return (
    <Suspense>
      <NewCommentFromDb />
    </Suspense>
  );
}
