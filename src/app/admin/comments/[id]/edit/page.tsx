import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/admin-table";
import { CommentForm } from "@/components/admin/entity-forms";
import { getCommentRecord, listUserOptions, listVideoOptions } from "@/lib/admin";

export const metadata: Metadata = { title: "Edit comment" };

async function EditCommentFromDb({ params }: PageProps<"/admin/comments/[id]/edit">) {
  const { id } = await params;
  const numericId = Number.parseInt(id, 10);
  if (!Number.isFinite(numericId)) {
    notFound();
  }
  const [comment, videos, authors] = await Promise.all([
    getCommentRecord(numericId),
    listVideoOptions(),
    listUserOptions(),
  ]);
  if (!comment) {
    notFound();
  }
  return (
    <div>
      <PageHeader title="Edit comment" description={`Id: ${comment.id}`} />
      <CommentForm
        comment={comment}
        videos={videos.map((video) => ({ value: video.id, label: video.title }))}
        authors={authors.map((user) => ({
          value: user.id,
          label: `${user.name} (${user.handle})`,
        }))}
      />
    </div>
  );
}

export default function EditCommentPage(props: PageProps<"/admin/comments/[id]/edit">) {
  return (
    <Suspense>
      <EditCommentFromDb {...props} />
    </Suspense>
  );
}
