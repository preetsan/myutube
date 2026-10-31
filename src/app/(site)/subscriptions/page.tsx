import type { Metadata } from "next";
import { Suspense } from "react";

import { SubscriptionsBoard } from "@/components/subscriptions-board";
import { getSubscriptionsBoardData } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Subscriptions",
  description: "Browse cat channels you follow and discover new ones on myutube.",
};

async function SubscriptionsFromDb({
  searchParams,
}: PageProps<"/subscriptions">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const { owned, subscriptions, explore, trending } = await getSubscriptionsBoardData();
  return (
    <SubscriptionsBoard
      query={query}
      owned={owned}
      subscriptions={subscriptions}
      explore={explore}
      trending={trending}
    />
  );
}

export default function SubscriptionsPage(props: PageProps<"/subscriptions">) {
  return (
    <Suspense>
      <SubscriptionsFromDb {...props} />
    </Suspense>
  );
}
