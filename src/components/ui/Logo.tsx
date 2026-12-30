import Link from "next/link";
import { Mascot } from "@/components/ui/Mascot";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2" aria-label="WCB home">
      <Mascot size={30} />
      <span className="display text-2xl font-extrabold tracking-tight">WCB</span>
      <span className="hidden text-sm text-ink-soft sm:inline">Word Chain Battle</span>
    </Link>
  );
}
