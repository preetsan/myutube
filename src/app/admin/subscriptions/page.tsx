import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";

import { deleteSubscription } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/admin-form";
import { AdminTable, PageHeader, Pagination } from "@/components/admin/admin-table";
import { listSubscriptionsPage, parsePage } from "@/lib/admin";

export const metadata: Metadata = { title: "Subscriptions" };

async function SubscriptionsFromDb({ searchParams }: PageProps<"/admin/subscriptions">) {
  const { page } = await searchParams;
  const data = await listSubscriptionsPage(parsePage(page));

  return (
    <div>
      <PageHeader
        title="Subscriptions"
        description="Which users follow which channels."
        actionHref="/admin/subscriptions/new"
        actionLabel="Add subscription"
      />
      <AdminTable columns={["User", "Channel", ""]}>
        {data.rows.map((row) => (
          <tr key={`${row.userId}:${row.channelId}`}>
            <td className="px-4 py-3">{row.userName}</td>
            <td className="px-4 py-3">{row.channelName}</td>
            <td className="space-x-3 px-4 py-3 text-right">
              <Link
                href={`/admin/subscriptions/${encodeURIComponent(row.userId)}/${encodeURIComponent(row.channelId)}/edit`}
                className="text-[#ff2d87] hover:underline"
              >
                Edit
              </Link>
              <DeleteButton
                action={deleteSubscription}
                fields={{ userId: row.userId, channelId: row.channelId }}
              />
            </td>
          </tr>
        ))}
      </AdminTable>
      <Pagination page={data.page} pages={data.pages} href="/admin/subscriptions" />
    </div>
  );
}

export default function AdminSubscriptionsPage(props: PageProps<"/admin/subscriptions">) {
  return (
    <Suspense>
      <SubscriptionsFromDb {...props} />
    </Suspense>
  );
}
