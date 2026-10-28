import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function icon(props: IconProps) {
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    ...props,
  };
}

export function HomeIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />
    </svg>
  );
}

export function ShortsIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <path d="M8 4h8l2 5-4 2 4 7-6 2-6-2 4-7-4-2z" />
    </svg>
  );
}

export function SubscriptionsIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <rect x="4" y="7" width="16" height="12" rx="2" />
      <path d="M8 7V5h8v2" />
      <path d="m10 13 5 2.5-5 2.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function YouIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M6 19c1.4-3 3.4-4.5 6-4.5S16.6 16 18 19" />
    </svg>
  );
}

export function HistoryIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <path d="M4 12a8 8 0 1 0 2-5.3" />
      <path d="M4 5v4h4" />
      <path d="M12 8v5l3 2" />
    </svg>
  );
}

export function WatchLaterIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v5l3 2" />
    </svg>
  );
}

export function LikedIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <path d="M7 11v9H4v-9z" />
      <path d="M7 20h9.4a2 2 0 0 0 1.9-1.4l1.5-5.2A1.5 1.5 0 0 0 18.4 11H14l.8-3.7A1.6 1.6 0 0 0 13 5.2L7 11" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function BellIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <path d="M6 16h12l-1.2-2.2a7 7 0 0 1-.8-3.3V9a4 4 0 1 0-8 0v1.5c0 1.1-.3 2.3-.8 3.3z" />
      <path d="M10 16a2 2 0 0 0 4 0" />
    </svg>
  );
}

export function CreateIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <rect x="3.5" y="6" width="13" height="12" rx="2" />
      <path d="m10 10 4 2-4 2z" fill="currentColor" stroke="none" />
      <path d="M17.5 9v6M20.5 12h-6" />
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <svg {...icon({ fill: "currentColor", stroke: "none", ...props })}>
      <path d="M8 5.8v12.4L19 12z" />
    </svg>
  );
}

export function VerifiedIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      {...props}
    >
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path
        d="m7.5 12.2 3 3 6-6"
        fill="none"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function MoreIcon(props: IconProps) {
  return (
    <svg {...icon({ fill: "currentColor", stroke: "none", ...props })}>
      <circle cx="12" cy="6" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="12" cy="18" r="1.4" />
    </svg>
  );
}

export function MicIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <rect x="9" y="3.5" width="6" height="10" rx="3" />
      <path d="M6.5 11a5.5 5.5 0 0 0 11 0" />
      <path d="M12 16.5V20" />
    </svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <path d="M16.5 13.5A7 7 0 0 1 10.2 4.4 7.2 7.2 0 1 0 19.6 13.8a7 7 0 0 1-3.1-.3z" />
    </svg>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <svg {...icon(props)}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v1.5M12 19.5V21M4.9 4.9l1.1 1.1M18 18l1.1 1.1M3 12h1.5M19.5 12H21M4.9 19.1 6 18M18 6l1.1-1.1" />
    </svg>
  );
}
