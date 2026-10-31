import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/admin-table";
import { ChannelForm } from "@/components/admin/entity-forms";
import { listUserOptions } from "@/lib/admin";

export const metadata: Metadata = { title: "New channel" };

async function NewChannelFromDb() {
  const owners = await listUserOptions();
  return (
    <div>
      <PageHeader title="New channel" />
      <ChannelForm
        owners={owners.map((user) => ({
          value: user.id,
          label: `${user.name} (${user.handle})`,
        }))}
      />
    </div>
  );
}

export default function NewChannelPage() {
  return (
    <Suspense>
      <NewChannelFromDb />
    </Suspense>
  );
}
