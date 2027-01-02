import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PortalLoginForm } from "@/components/PortalLoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string; next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const setupMissing = !isSupabaseConfigured() || params.setup === "1";
  const nextPath = params.next || "/portal/queue";

  return (
    <PortalLoginForm
      setupMissing={setupMissing}
      nextPath={nextPath}
      linkExpired={params.error === "reset_link_expired"}
    />
  );
}

export default function PortalLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ setup?: string; next?: string; error?: string }>;
}) {
  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Public Website
        </Link>
        <Suspense
          fallback={
            <div className="rounded-[2rem] bg-surface-lowest p-8 text-sm text-on-surface-variant">
              Loading login...
            </div>
          }
        >
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
