import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";

import { deleteVideoCategory } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/admin-form";
import { AdminTable, PageHeader, Pagination } from "@/components/admin/admin-table";
import { listVideoCategoriesPage, parsePage } from "@/lib/admin";

export const metadata: Metadata = { title: "Video categories" };

async function CategoriesFromDb({ searchParams }: PageProps<"/admin/video-categories">) {
  const { page } = await searchParams;
  const data = await listVideoCategoriesPage(parsePage(page));

  return (
    <div>
      <PageHeader
        title="Video categories"
        description="Tags used to filter videos on the home page."
        actionHref="/admin/video-categories/new"
        actionLabel="Add category"
      />
      <AdminTable columns={["Video", "Category", ""]}>
        {data.rows.map((row) => (
          <tr key={`${row.videoId}:${row.category}`}>
            <td className="px-4 py-3">{row.videoTitle}</td>
            <td className="px-4 py-3">{row.category}</td>
            <td className="space-x-3 px-4 py-3 text-right">
              <Link
                href={`/admin/video-categories/${encodeURIComponent(row.videoId)}/${encodeURIComponent(row.category)}/edit`}
                className="text-[#ff2d87] hover:underline"
              >
                Edit
              </Link>
              <DeleteButton
                action={deleteVideoCategory}
                fields={{ videoId: row.videoId, category: row.category }}
              />
            </td>
          </tr>
        ))}
      </AdminTable>
      <Pagination page={data.page} pages={data.pages} href="/admin/video-categories" />
    </div>
  );
}

export default function VideoCategoriesPage(props: PageProps<"/admin/video-categories">) {
  return (
    <Suspense>
      <CategoriesFromDb {...props} />
    </Suspense>
  );
}
