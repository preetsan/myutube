import type { Metadata } from "next";

import { SubscriptionsBoard } from "@/components/subscriptions-board";

export const metadata: Metadata = {
  title: "Subscriptions",
  description: "Browse cat channels you follow and discover new ones on myutube.",
};

export default async function SubscriptionsPage({
  searchParams,
}: PageProps<"/subscriptions">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  return <SubscriptionsBoard query={query} />;
}
