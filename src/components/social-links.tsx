import { AtSign } from "lucide-react";

/** Official profiles: X is the product account, Threads is the developer's public build log. */
export const X_URL = "https://x.com/bovedamarket";
export const X_HANDLE = "@bovedamarket";
export const THREADS_URL = "https://www.threads.net/@yoelbass";
export const THREADS_HANDLE = "@yoelbass";

/** Threads' @ mark from the shared icon set, so it follows the active theme. */
export function ThreadsMark({ size = 16, className }: { size?: number; className?: string }) {
  return <AtSign size={size} className={className} aria-hidden />;
}
