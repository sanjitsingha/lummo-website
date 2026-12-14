import type { Metadata } from "next";
import KeystaticApp from "./keystatic";

export const metadata: Metadata = {
  title: "Blog editor - lummo",
  robots: { index: false, follow: false },
};

/**
 * The blog editor takes the whole page and routes inside itself. The pages under it render nothing, but they are
 * still rendered here, so Next.js can check them for instant navigation.
 */
export default function KeystaticLayout({ children }: LayoutProps<"/keystatic">) {
  return (
    <>
      <KeystaticApp />
      {children}
    </>
  );
}
