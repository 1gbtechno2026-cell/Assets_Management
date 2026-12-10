"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Shield, AlertCircle } from "lucide-react";

export default function TwoFactorSettingsPage() {
  const router = useRouter();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [disablePassword, setDisablePassword] = useState("");

  async function handleEnable2FA() {
    setLoading(true);
    try {
      // Get current user email (would come from session in production)
      const response = await fetch("/api/auth/me");
      const { email } = await response.json();

      // Redirect to 2FA setup page
      router.push(`/auth/setup-2fa?email=${encodeURIComponent(email)}`);
    } catch (error) {
      toast.error("Failed to setup 2FA");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDisable2FA() {
    if (!disablePassword) {
      toast.error("Please enter your password");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/2fa/disable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: disablePassword }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error || "Failed to disable 2FA");
        return;
      }

      toast.success("2FA disabled successfully");
      setTwoFactorEnabled(false);
      setShowDisableModal(false);
      setDisablePassword("");
    } catch (error) {
      toast.error("An error occurred");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6">
      <div className="max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Two-Factor Authentication</h1>
          <p className="text-slate-600">Secure your account with an additional authentication factor</p>
        </div>

        {/* 2FA Status Card */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Shield className="h-8 w-8 text-purple-600" />
              <div>
                <h2 className="font-semibold text-slate-900">Status</h2>
                <p className="text-sm text-slate-600">
                  {twoFactorEnabled
                    ? "Two-factor authentication is enabled"
                    : "Two-factor authentication is not enabled"}
                </p>
              </div>
            </div>
            <div
              className={`h-3 w-3 rounded-full ${
                twoFactorEnabled ? "bg-green-500" : "bg-slate-300"
              }`}
            />
          </div>
        </div>

        {/* Info Card */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex gap-3">
          <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-semibold mb-1">Why use 2FA?</p>
            <p>
              Two-factor authentication adds an extra security layer to your account. Even if someone
              obtains your password, they won't be able to access your account without your authenticator
              app or backup codes.
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex gap-3">
          {!twoFactorEnabled ? (
            <button
              onClick={handleEnable2FA}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              {loading ? "Setting up..." : "Enable 2FA"}
            </button>
          ) : (
            <>
              <button
                onClick={() => setShowDisableModal(true)}
                disabled={loading}
                className="bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                {loading ? "Disabling..." : "Disable 2FA"}
              </button>
            </>
          )}
        </div>

        {/* Supported Methods */}
        <div className="mt-8 p-4 bg-slate-50 rounded-lg border border-slate-200">
          <h3 className="font-semibold text-slate-900 mb-3">Supported Authenticator Apps:</h3>
          <ul className="space-y-2 text-sm text-slate-700">
            <li>• Google Authenticator</li>
            <li>• Microsoft Authenticator</li>
            <li>• Authy</li>
            <li>• 1Password</li>
            <li>• LastPass Authenticator</li>
          </ul>
        </div>

        {/* Disable 2FA Modal */}
        {showDisableModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Disable 2FA</h3>
              <p className="text-sm text-slate-600 mb-6">
                Enter your password to confirm disabling two-factor authentication.
              </p>

              <input
                type="password"
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg mb-6 focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600"
                disabled={loading}
              />

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowDisableModal(false);
                    setDisablePassword("");
                  }}
                  disabled={loading}
                  className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDisable2FA}
                  disabled={loading || !disablePassword}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
                >
                  {loading ? "Disabling..." : "Disable"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
