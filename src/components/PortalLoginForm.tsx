"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { signInPortal } from "@/app/actions/portal";

export function PortalLoginForm({
  setupMissing,
  nextPath,
}: {
  setupMissing: boolean;
  nextPath: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signInPortal(email, password);
    if (!res.ok) {
      setError(res.message);
      setLoading(false);
      return;
    }
    router.push(nextPath || "/portal/queue");
    router.refresh();
  };

  return (
    <div className="rounded-[2rem] bg-surface-lowest p-7 md:p-9 ambient-emerald-shadow space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-primary-fixed/60 text-primary-deep flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-serif-brand text-2xl font-semibold text-primary-deep">
            Doctor Portal Login
          </h1>
          <p className="text-xs text-on-surface-variant">
            Sampoorna Eye &amp; Dental Care Clinic
          </p>
        </div>
      </div>

      {setupMissing && (
        <div className="rounded-2xl bg-tertiary-fixed/50 text-tertiary-deep p-4 text-xs leading-relaxed">
          <strong>Setup Required:</strong> Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code> (and apply the SQL files in{" "}
          <code>supabase/migrations/</code>) to activate doctor sign-in and patient records.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-on-surface-variant mb-1">
            Doctor Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="doctor@sampoornacare.in"
            className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 text-sm border border-tertiary/30 focus:outline-none focus:ring-2 focus:ring-tertiary"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-on-surface-variant mb-1">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 text-sm border border-tertiary/30 focus:outline-none focus:ring-2 focus:ring-tertiary"
          />
        </div>

        {error && (
          <div className="rounded-2xl bg-secondary-fixed/80 text-secondary px-4 py-2.5 text-xs font-medium">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-full text-sm font-semibold bg-primary text-on-primary hover:bg-primary-hover transition-colors disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In to Portal"}
        </button>
      </form>
    </div>
  );
}
