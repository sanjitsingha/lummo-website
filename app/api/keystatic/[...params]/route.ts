import { makeRouteHandler } from "@keystatic/next/route-handler";
import config from "@/keystatic.config";

let handler: ReturnType<typeof makeRouteHandler> | undefined;

/**
 * Made on the first request rather than when the file loads: Keystatic throws when the GitHub App keys are missing,
 * and that must not stop the site from building before they are added in Vercel.
 */
const getHandler = () => (handler ??= makeRouteHandler({ config }));

/** The editor's sign-in with GitHub, and its reads and saves. */
export const GET = (request: Request) => getHandler().GET(request);
export const POST = (request: Request) => getHandler().POST(request);
