import Image from "next/image";
import { MICROSOFT_STORE_URL } from "@/lib/store";

/**
 * The "Download from the Microsoft Store" badge: the Store's bag and two lines of Segoe UI, as Microsoft
 * draws it. It's as tall as the Linux button, so the page doesn't shift when the button swaps on Linux.
 * Each click is a "download" event in Umami, with where on the site the badge sits.
 */
export default function MicrosoftStoreBadge({ placement }: { placement: string }) {
  return (
    <a
      href={MICROSOFT_STORE_URL}
      aria-label="Download lummo from the Microsoft Store"
      data-umami-event="download"
      data-umami-event-platform="windows"
      data-umami-event-placement={placement}
      className="inline-flex h-12 items-center gap-3 rounded-[10px] bg-[#f5f5f7] pr-6 pl-4 font-['Segoe_UI',system-ui,sans-serif] text-[#0a0a0b] shadow-[0_8px_30px_-8px_rgba(255,255,255,0.28)] transition-[background-color,transform] duration-200 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent active:scale-[0.98] lg:h-[52px] lg:pr-7"
    >
      <Image src="/microsoft-store.png" alt="" width={300} height={300} sizes="32px" className="size-7 shrink-0 lg:size-8" />
      <span className="flex flex-col items-start text-left leading-none">
        <span className="text-[11px] lg:text-[12px]">Download from the</span>
        <span className="mt-[3px] text-[17px] font-semibold tracking-[-0.01em] lg:text-[18px]">Microsoft Store</span>
      </span>
    </a>
  );
}
