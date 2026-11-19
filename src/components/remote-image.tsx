import Image from "next/image";

import { isMediaSrc } from "@/lib/media";

export function isHttpSrc(src: string) {
  return isMediaSrc(src);
}

export function AvatarImage({
  src,
  label,
  sizes,
  className = "object-cover",
}: {
  src: string;
  label: string;
  sizes: string;
  className?: string;
}) {
  if (!isHttpSrc(src)) {
    return (
      <span
        aria-hidden
        className="flex size-full items-center justify-center text-[0.7em] font-semibold uppercase text-zinc-600 dark:text-zinc-200"
      >
        {label.trim().charAt(0) || "?"}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={sizes}
      unoptimized
      className={className}
    />
  );
}

export function OptionalFillImage({
  src,
  alt = "",
  sizes,
  className,
  priority,
}: {
  src: string;
  alt?: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  if (!isHttpSrc(src)) {
    return null;
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized
      className={className}
      priority={priority}
    />
  );
}
