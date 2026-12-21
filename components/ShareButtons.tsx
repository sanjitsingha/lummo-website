"use client";

import { type ReactNode, useEffect, useState } from "react";

type Props = {
  /** The full address of the page being shared */
  url: string;
  title: string;
};

const BUTTON =
  "flex size-9 items-center justify-center rounded-full bg-white/10 text-ink transition-colors duration-150 hover:bg-white/20";

/** A solid icon in the text color; share and check are Material Icons (Apache 2.0). */
const Icon = ({ children }: { children: ReactNode }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="currentColor">
    {children}
  </svg>
);

/**
 * The share button on a blog post: it opens the device's own share sheet where the browser has one (phones, Windows,
 * macOS), and otherwise copies the link.
 */
export default function ShareButtons({ url, title }: Props) {
  const [copied, setCopied] = useState(false);

  // "Link copied" shows for two seconds
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // closed without sharing
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // the browser refused the clipboard; nothing to show
    }
  };

  return (
    <div className="relative">
      {/* the "Link copied" tooltip above the button; screen readers hear the status line instead */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-xs font-medium whitespace-nowrap text-black transition duration-150 ${
          copied ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
        }`}
      >
        Link copied
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-ink" />
      </span>
      <span role="status" className="sr-only">
        {copied ? "Link copied" : ""}
      </span>
      <button type="button" onClick={share} aria-label="Share" title="Share" className={BUTTON}>
        <Icon>
          {copied ? (
            <path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
          ) : (
            <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z" />
          )}
        </Icon>
      </button>
    </div>
  );
}
