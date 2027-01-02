"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Lock, Mail } from "lucide-react";
import { signInPortal } from "@/app/actions/portal";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function PortalLoginForm({
  setupMissing,
  nextPath,
  linkExpired,
}: {
  setupMissing: boolean;
  nextPath: string;
  linkExpired?: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"password" | "recover">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(
    linkExpired
      ? {
          ok: false,
          message:
            "Your email sign-in/reset link expired or was already used. Request a fresh link below.",
        }
      : null
  );

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    const res = await signInPortal(email, password);
    if (!res.ok) {
      setFeedback({ ok: false, message: res.message });
      setLoading(false);
      return;
    }
    router.push(nextPath || "/portal/queue");
    router.refresh();
  };

  const handleSendResetEmail = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setFeedback({
        ok: false,
        message: "Please enter your doctor email address first.",
      });
      return;
    }
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setFeedback({ ok: false, message: "Supabase is not configured yet." });
      return;
    }

    setLoading(true);
    setFeedback(null);
    const redirectTo = `${window.location.origin}/portal/auth/callback?next=/portal/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo,
    });
    setLoading(false);

    if (error) {
      setFeedback({ ok: false, message: error.message });
      return;
    }
    setFeedback({
      ok: true,
      message: `Password reset link sent to ${cleanEmail}. Check your inbox (and spam folder) and click the link to set a new password.`,
    });
  };

  const handleSendMagicLink = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setFeedback({
        ok: false,
        message: "Please enter your doctor email address first.",
      });
      return;
    }
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setFeedback({ ok: false, message: "Supabase is not configured yet." });
      return;
    }

    setLoading(true);
    setFeedback(null);
    const emailRedirectTo = `${window.location.origin}/portal/auth/callback?next=/portal/queue`;
    const { error } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        shouldCreateUser: false,
        emailRedirectTo,
      },
    });
    setLoading(false);

    if (error) {
      setFeedback({ ok: false, message: error.message });
      return;
    }
    setFeedback({
      ok: true,
      message: `1-click sign-in link sent to ${cleanEmail}. Open the email on this browser to enter Today's Queue directly.`,
    });
  };

  return (
    <div className="rounded-[2rem] bg-surface-lowest p-7 md:p-9 ambient-emerald-shadow space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-primary-fixed/60 text-primary-deep flex items-center justify-center">
          {mode === "password" ? (
            <Lock className="w-5 h-5" />
          ) : (
            <KeyRound className="w-5 h-5" />
          )}
        </div>
        <div>
          <h1 className="font-serif-brand text-2xl font-semibold text-primary-deep">
            {mode === "password" ? "Doctor Portal Login" : "Recover Portal Access"}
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

      {mode === "password" ? (
        <form onSubmit={handlePasswordSignIn} className="space-y-4">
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
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-on-surface-variant">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setMode("recover");
                  setFeedback(null);
                }}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 text-sm border border-tertiary/30 focus:outline-none focus:ring-2 focus:ring-tertiary"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-2xl px-4 py-2.5 text-xs font-medium ${
                feedback.ok
                  ? "bg-primary-fixed/60 text-primary-deep"
                  : "bg-secondary-fixed/80 text-secondary"
              }`}
            >
              {feedback.message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full text-sm font-semibold bg-primary text-on-primary hover:bg-primary-hover transition-colors disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In to Portal"}
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("recover");
              setFeedback(null);
            }}
            className="w-full text-center text-xs font-semibold text-on-surface-variant hover:text-primary"
          >
            Prefer a 1-click email login link?
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-on-surface-variant leading-relaxed">
            For security, existing passwords are encrypted and cannot be viewed — enter your registered doctor email to either <strong>sign in with a 1-click email link</strong> or <strong>set a new password</strong>.
          </p>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">
              Registered Doctor Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. jyotendra@gmail.com"
              className="w-full rounded-2xl bg-surface-cream px-4 py-2.5 text-sm border border-tertiary/30 focus:outline-none focus:ring-2 focus:ring-tertiary"
            />
          </div>

          {feedback && (
            <div
              className={`rounded-2xl px-4 py-2.5 text-xs font-medium ${
                feedback.ok
                  ? "bg-primary-fixed/60 text-primary-deep"
                  : "bg-secondary-fixed/80 text-secondary"
              }`}
            >
              {feedback.message}
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={handleSendMagicLink}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold bg-primary text-on-primary hover:bg-primary-hover transition-colors disabled:opacity-60"
            >
              <Mail className="w-4 h-4" />
              {loading ? "Sending..." : "Email Me a 1-Click Sign-In Link"}
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleSendResetEmail}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold border border-tertiary/60 bg-surface-cream text-primary hover:bg-surface-low transition-colors disabled:opacity-60"
            >
              <KeyRound className="w-4 h-4" />
              {loading ? "Sending..." : "Send Password Reset Link"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMode("password");
              setFeedback(null);
            }}
            className="w-full text-center text-xs font-semibold text-primary hover:underline"
          >
            Back to password sign-in
          </button>
        </div>
      )}
    </div>
  );
}
