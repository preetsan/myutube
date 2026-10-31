import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/admin-table";
import { SubscriptionForm } from "@/components/admin/entity-forms";
import { listChannelOptions, listUserOptions } from "@/lib/admin";

export const metadata: Metadata = { title: "New subscription" };

async function NewSubscriptionFromDb() {
  const [users, channels] = await Promise.all([listUserOptions(), listChannelOptions()]);
  return (
    <div>
      <PageHeader title="Add subscription" />
      <SubscriptionForm
        users={users.map((user) => ({ value: user.id, label: `${user.name} (${user.handle})` }))}
        channels={channels.map((channel) => ({ value: channel.id, label: channel.name }))}
      />
    </div>
  );
}

export default function NewSubscriptionPage() {
  return (
    <Suspense>
      <NewSubscriptionFromDb />
    </Suspense>
  );
}
