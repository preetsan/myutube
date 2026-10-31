import type { Metadata } from "next";

import { PageHeader } from "@/components/admin/admin-table";
import { UserForm } from "@/components/admin/entity-forms";

export const metadata: Metadata = { title: "New user" };

export default function NewUserPage() {
  return (
    <div>
      <PageHeader title="New user" description="Create a catalog user." />
      <UserForm />
    </div>
  );
}
