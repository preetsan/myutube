import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";

import { deleteVideo } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/admin-form";
import { AdminTable, PageHeader, Pagination } from "@/components/admin/admin-table";
import { listVideosPage, parsePage } from "@/lib/admin";

export const metadata: Metadata = { title: "Videos" };

async function VideosFromDb({ searchParams }: PageProps<"/admin/videos">) {
  const { page } = await searchParams;
  const data = await listVideosPage(parsePage(page));

  return (
    <div>
      <PageHeader
        title="Videos"
        description="Long-form videos on the home and watch pages."
        actionHref="/admin/videos/new"
        actionLabel="Add video"
      />
      <AdminTable columns={["Id", "Title", "Channel", "Views", "Duration", ""]}>
        {data.rows.map((video) => (
          <tr key={video.id}>
            <td className="px-4 py-3 font-mono text-xs">{video.id}</td>
            <td className="px-4 py-3">{video.title}</td>
            <td className="px-4 py-3">{video.channelName}</td>
            <td className="px-4 py-3">{video.views}</td>
            <td className="px-4 py-3">{video.duration}</td>
            <td className="space-x-3 px-4 py-3 text-right">
              <Link href={`/admin/videos/${video.id}/edit`} className="text-[#ff2d87] hover:underline">
                Edit
              </Link>
              <DeleteButton action={deleteVideo} fields={{ id: video.id }} />
            </td>
          </tr>
        ))}
      </AdminTable>
      <Pagination page={data.page} pages={data.pages} href="/admin/videos" />
    </div>
  );
}

export default function VideosPage(props: PageProps<"/admin/videos">) {
  return (
    <Suspense>
      <VideosFromDb {...props} />
    </Suspense>
  );
}
