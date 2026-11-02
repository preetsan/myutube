import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";

import { deleteUser } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/admin-form";
import { AdminTable, PageHeader, Pagination } from "@/components/admin/admin-table";
import { listUsersPage, parsePage } from "@/lib/admin";

export const metadata: Metadata = { title: "Users" };

async function UsersFromDb({ searchParams }: PageProps<"/admin/users">) {
  const { page } = await searchParams;
  const data = await listUsersPage(parsePage(page));

  return (
    <div>
      <PageHeader
        title="Users"
        description="Channel owners and comment authors."
        actionHref="/admin/users/new"
        actionLabel="Add user"
      />
      <AdminTable columns={["Id", "Name", "Email", "Handle", "Admin", "Created", ""]}>
        {data.rows.map((user) => (
          <tr key={user.id} className="bg-background">
            <td className="px-4 py-3 font-mono text-xs">{user.id}</td>
            <td className="px-4 py-3">{user.name}</td>
            <td className="px-4 py-3">{user.email}</td>
            <td className="px-4 py-3">{user.handle}</td>
            <td className="px-4 py-3">{user.admin ? "Yes" : ""}</td>
            <td className="px-4 py-3 text-zinc-500">
              {user.createdAt.toISOString().slice(0, 10)}
            </td>
            <td className="space-x-3 px-4 py-3 text-right">
              <Link href={`/admin/users/${user.id}/edit`} className="text-[#ff2d87] hover:underline">
                Edit
              </Link>
              <DeleteButton action={deleteUser} fields={{ id: user.id }} />
            </td>
          </tr>
        ))}
      </AdminTable>
      <Pagination page={data.page} pages={data.pages} href="/admin/users" />
    </div>
  );
}

export default function UsersPage(props: PageProps<"/admin/users">) {
  return (
    <Suspense>
      <UsersFromDb {...props} />
    </Suspense>
  );
}
