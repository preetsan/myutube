"use client";

import { useState } from "react";

export function SubscribeButton({
  initialSubscribed,
}: {
  initialSubscribed: boolean;
  channelName: string;
}) {
  const [subscribed, setSubscribed] = useState(initialSubscribed);

  return (
    <button
      type="button"
      aria-pressed={subscribed}
      onClick={() => setSubscribed((value) => !value)}
      className={`h-9 rounded-full px-5 text-sm font-semibold ${
        subscribed
          ? "bg-[#2a2a2a] text-zinc-100 hover:bg-[#333]"
          : "bg-[#ff2d87] text-white hover:bg-[#e02678]"
      }`}
    >
      {subscribed ? "Subscribed" : "Subscribe"}
    </button>
  );
}
