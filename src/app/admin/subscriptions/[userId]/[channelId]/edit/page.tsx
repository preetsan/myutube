import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/admin-table";
import { SubscriptionForm } from "@/components/admin/entity-forms";
import { getSubscriptionRecord, listChannelOptions, listUserOptions } from "@/lib/admin";

export const metadata: Metadata = { title: "Edit subscription" };

async function EditSubscriptionFromDb({
  params,
}: PageProps<"/admin/subscriptions/[userId]/[channelId]/edit">) {
  const { userId, channelId } = await params;
  const [record, users, channels] = await Promise.all([
    getSubscriptionRecord(userId, channelId),
    listUserOptions(),
    listChannelOptions(),
  ]);
  if (!record) {
    notFound();
  }
  return (
    <div>
      <PageHeader title="Edit subscription" />
      <SubscriptionForm
        record={record}
        users={users.map((user) => ({ value: user.id, label: `${user.name} (${user.handle})` }))}
        channels={channels.map((channel) => ({ value: channel.id, label: channel.name }))}
      />
    </div>
  );
}

export default function EditSubscriptionPage(
  props: PageProps<"/admin/subscriptions/[userId]/[channelId]/edit">,
) {
  return (
    <Suspense>
      <EditSubscriptionFromDb {...props} />
    </Suspense>
  );
}
