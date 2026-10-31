import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";

import { deleteComment } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/admin-form";
import { AdminTable, PageHeader, Pagination } from "@/components/admin/admin-table";
import { listCommentsPage, parsePage } from "@/lib/admin";

export const metadata: Metadata = { title: "Comments" };

async function CommentsFromDb({ searchParams }: PageProps<"/admin/comments">) {
  const { page } = await searchParams;
  const data = await listCommentsPage(parsePage(page));

  return (
    <div>
      <PageHeader
        title="Comments"
        description="Comments shown on watch pages."
        actionHref="/admin/comments/new"
        actionLabel="Add comment"
      />
      <AdminTable columns={["Id", "Video", "Author", "Comment", "Posted", ""]}>
        {data.rows.map((row) => (
          <tr key={row.id}>
            <td className="px-4 py-3 font-mono text-xs">{row.id}</td>
            <td className="px-4 py-3">{row.videoTitle}</td>
            <td className="px-4 py-3">{row.authorName}</td>
            <td className="max-w-sm truncate px-4 py-3">{row.body}</td>
            <td className="px-4 py-3">{row.postedAgo}</td>
            <td className="space-x-3 px-4 py-3 text-right">
              <Link
                href={`/admin/comments/${row.id}/edit`}
                className="text-[#ff2d87] hover:underline"
              >
                Edit
              </Link>
              <DeleteButton action={deleteComment} fields={{ id: String(row.id) }} />
            </td>
          </tr>
        ))}
      </AdminTable>
      <Pagination page={data.page} pages={data.pages} href="/admin/comments" />
    </div>
  );
}

export default function CommentsPage(props: PageProps<"/admin/comments">) {
  return (
    <Suspense>
      <CommentsFromDb {...props} />
    </Suspense>
  );
}
