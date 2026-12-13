import Link from "next/link";
import { actionClass } from "@/components/ui/actions";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-[960px] px-4 py-20 text-center sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">We don&apos;t track that company</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">
        It may not be in our list yet, or the link has a typo. Search the companies we do track instead.
      </p>
      <Link href="/companies" className={`mt-6 rounded-lg px-5 py-2.5 text-sm ${actionClass("primary")}`}>
        Back to all companies
      </Link>
    </main>
  );
}
