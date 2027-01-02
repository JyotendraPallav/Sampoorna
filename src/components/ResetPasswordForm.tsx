"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setTimeout(() => setHasSession(false), 0);
      return;
    }
    supabase.auth.getUser().then(({ data }) => {
      setHasSession(Boolean(data.user));
    });
  }, []);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (password.length < 8) {
      setMessage({
        ok: false,
        text: "Please choose a password with at least 8 characters.",
      });
      return;
    }
    if (password !== confirmPassword) {
      setMessage({ ok: false, text: "Both passwords must match." });
      return;
    }

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setMessage({ ok: false, text: "Supabase is not configured." });
      return;
    }

    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);

    if (error) {
      setMessage({ ok: false, text: error.message });
      return;
    }

    setMessage({
      ok: true,
      text: "New password saved! Opening Today's Queue...",
    });
    setTimeout(() => {
      router.push("/portal/queue");
      router.refresh();
    }, 900);
  };

  return (
    <div className="rounded-[2rem] bg-surface-lowest p-7 md:p-9 ambient-emerald-shadow space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-primary-fixed/60 text-primary-deep flex items-center justify-center">
          <KeyRound className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-serif-brand text-2xl font-semibold text-primary-deep">
            Set New Password
          </h1>
          <p className="text-xs text-on-surface-variant">
            Sampoorna Doctor Portal
          </p>
        </div>
      </div>

      {hasSession === false ? (
        <div className="space-y-4 text-xs md:text-sm text-on-surface-variant">
          <div className="rounded-2xl bg-secondary-fixed/70 text-secondary p-4">
            This reset link has expired or wasn&apos;t opened from your recovery email.
          </div>
          <Link
            href="/portal/login"
            className="inline-flex items-center justify-center w-full py-3 rounded-full bg-primary text-on-primary text-sm font-semibold hover:bg-primary-hover"
          >
            Request a New Reset Link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              New Password (min 8 characters)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 text-sm border border-tertiary/30 focus:outline-none focus:ring-2 focus:ring-tertiary"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 text-sm border border-tertiary/30 focus:outline-none focus:ring-2 focus:ring-tertiary"
            />
          </div>

          {message && (
            <div
              className={`rounded-2xl px-4 py-2.5 text-xs font-medium ${
                message.ok
                  ? "bg-primary-fixed/60 text-primary-deep"
                  : "bg-secondary-fixed/80 text-secondary"
              }`}
            >
              {message.text}
            </div>
          )}

          <button
            type="submit"
            disabled={saving || hasSession === null}
            className="w-full py-3 rounded-full text-sm font-semibold bg-primary text-on-primary hover:bg-primary-hover transition-colors disabled:opacity-60"
          >
            {saving ? "Saving..." : "Update Password"}
          </button>
        </form>
      )}
    </div>
  );
}
