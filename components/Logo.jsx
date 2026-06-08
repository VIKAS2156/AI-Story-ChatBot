import Link from "next/link";
import { AlignEndVertical } from "lucide-react";

export default function Logo({ href = "/", compact = false }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
        <AlignEndVertical className="h-5 w-5" strokeWidth={2.5} />
      </span>
      {!compact && (
        <span className="text-lg font-bold tracking-tight text-zinc-900">
          Req<span className="text-brand-500">Align</span>
        </span>
      )}
    </Link>
  );
}
