import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageHeader } from "@/components/admin/admin-table";
import { UserForm } from "@/components/admin/entity-forms";
import { getUserRecord } from "@/lib/admin";

export const metadata: Metadata = { title: "Edit user" };

async function EditUserFromDb({ params }: PageProps<"/admin/users/[id]/edit">) {
  const { id } = await params;
  const user = await getUserRecord(id);
  if (!user) {
    notFound();
  }
  return (
    <div>
      <PageHeader title={`Edit ${user.name}`} description={`Id: ${user.id}`} />
      <UserForm user={user} />
    </div>
  );
}

export default function EditUserPage(props: PageProps<"/admin/users/[id]/edit">) {
  return (
    <Suspense>
      <EditUserFromDb {...props} />
    </Suspense>
  );
}
