"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Lock, HelpCircle } from "lucide-react";

export default function Verify2FAPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [method, setMethod] = useState<"totp" | "backup">("totp");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleVerify() {
    if (!code || code.length < 6) {
      toast.error("Please enter a valid code");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/2fa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          code: method === "totp" ? code : code.replace(/\s/g, ""),
          method,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Invalid code");
        return;
      }

      toast.success("2FA verified!");
      router.push("/dashboard");
    } catch (error) {
      toast.error("An error occurred");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Verify 2FA</h1>
          <p className="text-slate-400">Enter your authentication code</p>
        </div>

        {/* Verify Card */}
        <div className="bg-slate-800 rounded-lg shadow-xl p-8 border border-slate-700">
          {/* Method Selector */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => {
                setMethod("totp");
                setCode("");
              }}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                method === "totp"
                  ? "bg-purple-600 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              Authenticator
            </button>
            <button
              onClick={() => {
                setMethod("backup");
                setCode("");
              }}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                method === "backup"
                  ? "bg-purple-600 text-white"
                  : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              Backup Code
            </button>
          </div>

          {/* Input */}
          <div className="mb-6">
            {method === "totp" ? (
              <div>
                <label htmlFor="code" className="block text-sm font-medium text-slate-200 mb-2">
                  6-digit code from your authenticator app:
                </label>
                <input
                  id="code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white text-center text-2xl tracking-widest font-mono placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  disabled={loading}
                />
              </div>
            ) : (
              <div>
                <label htmlFor="backup" className="block text-sm font-medium text-slate-200 mb-2">
                  Backup code:
                </label>
                <input
                  id="backup"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="XXXXXXXX"
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white font-mono placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  disabled={loading}
                />
              </div>
            )}
          </div>

          {/* Verify Button */}
          <button
            onClick={handleVerify}
            disabled={loading || code.length < 6}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2 rounded-lg transition-colors mb-6"
          >
            {loading ? "Verifying..." : "Verify"}
          </button>

          {/* Help Info */}
          <div className="bg-slate-700/50 rounded-lg p-4 flex gap-3">
            <HelpCircle className="h-5 w-5 text-slate-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-slate-300">
              {method === "totp" ? (
                <p>Enter the 6-digit code from your authenticator app. It refreshes every 30 seconds.</p>
              ) : (
                <p>Enter one of your backup codes if you don't have access to your authenticator app.</p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-slate-400 text-sm mt-6">
          <a href="/auth/login" className="text-purple-400 hover:text-purple-300 font-medium">
            Back to login
          </a>
        </p>
      </div>
    </div>
  );
}
