import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-baseline gap-2" aria-label="WCB home">
      <span className="display text-2xl font-semibold tracking-tight">WCB</span>
      <span className="eyebrow hidden sm:inline">Word Chain Battle</span>
    </Link>
  );
}
