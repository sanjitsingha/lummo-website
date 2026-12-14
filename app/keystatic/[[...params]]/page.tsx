import { Suspense } from "react";
import { connection } from "next/server";

/**
 * Renders nothing, but tells Next.js these pages are made per request. The editor's addresses are not known when
 * the site is built, and without this marker the build stops on its metadata.
 */
async function RequestTime() {
  await connection();
  return null;
}

/** Every /keystatic address; the editor in the layout draws them. */
export default function KeystaticPage() {
  return (
    <Suspense>
      <RequestTime />
    </Suspense>
  );
}
