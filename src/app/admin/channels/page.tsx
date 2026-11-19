import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";

import { deleteChannel } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/admin-form";
import { AdminTable, PageHeader, Pagination } from "@/components/admin/admin-table";
import { listChannelsPage, parsePage } from "@/lib/admin";
import { formatSubscriberLabel, formatVideoLabel } from "@/lib/format";

export const metadata: Metadata = { title: "Channels" };

async function ChannelsFromDb({ searchParams }: PageProps<"/admin/channels">) {
  const { page } = await searchParams;
  const data = await listChannelsPage(parsePage(page));

  return (
    <div>
      <PageHeader
        title="Channels"
        description="Public channel profiles shown on the site."
        actionHref="/admin/channels/new"
        actionLabel="Add channel"
      />
      <AdminTable columns={["Id", "Name", "Owner", "Subscribers", "Videos", ""]}>
        {data.rows.map((channel) => (
          <tr key={channel.id}>
            <td className="px-4 py-3 font-mono text-xs">{channel.id}</td>
            <td className="px-4 py-3">{channel.name}</td>
            <td className="px-4 py-3 font-mono text-xs">{channel.ownerId}</td>
            <td className="px-4 py-3">{formatSubscriberLabel(channel.subscriberCount)}</td>
            <td className="px-4 py-3">{formatVideoLabel(channel.videoCount)}</td>
            <td className="space-x-3 px-4 py-3 text-right">
              <Link
                href={`/admin/channels/${channel.id}/edit`}
                className="text-[#ff2d87] hover:underline"
              >
                Edit
              </Link>
              <DeleteButton action={deleteChannel} fields={{ id: channel.id }} />
            </td>
          </tr>
        ))}
      </AdminTable>
      <Pagination page={data.page} pages={data.pages} href="/admin/channels" />
    </div>
  );
}

export default function ChannelsPage(props: PageProps<"/admin/channels">) {
  return (
    <Suspense>
      <ChannelsFromDb {...props} />
    </Suspense>
  );
}
