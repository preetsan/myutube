import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/admin-table";
import { ChannelForm } from "@/components/admin/entity-forms";
import { getChannelRecord, listUserOptions } from "@/lib/admin";

export const metadata: Metadata = { title: "Edit channel" };

async function EditChannelFromDb({ params }: PageProps<"/admin/channels/[id]/edit">) {
  const { id } = await params;
  const [channel, owners] = await Promise.all([getChannelRecord(id), listUserOptions()]);
  if (!channel) {
    notFound();
  }
  return (
    <div>
      <PageHeader title={`Edit ${channel.name}`} description={`Id: ${channel.id}`} />
      <ChannelForm
        channel={channel}
        owners={owners.map((user) => ({
          value: user.id,
          label: `${user.name} (${user.handle})`,
        }))}
      />
    </div>
  );
}

export default function EditChannelPage(props: PageProps<"/admin/channels/[id]/edit">) {
  return (
    <Suspense>
      <EditChannelFromDb {...props} />
    </Suspense>
  );
}
