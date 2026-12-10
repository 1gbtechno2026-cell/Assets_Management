"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Copy, Download, AlertCircle, CheckCircle2 } from "lucide-react";

export default function Setup2FAPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [step, setStep] = useState<"scan" | "verify" | "backup">("scan");
  const [qrCode, setQrCode] = useState("");
  const [secret, setSecret] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [verifyCode, setVerifyCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);

  useEffect(() => {
    // Generate QR code on mount
    generateQRCode();
  }, []);

  async function generateQRCode() {
    try {
      const res = await fetch("/api/auth/2fa/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to generate QR code");
        return;
      }

      setSecret(data.secret);
      setQrCode(data.qrCode);
      setBackupCodes(data.backupCodes);
    } catch (error) {
      toast.error("An error occurred");
      console.error(error);
    }
  }

  async function handleVerify() {
    if (!verifyCode || verifyCode.length !== 6) {
      toast.error("Please enter a valid 6-digit code");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/2fa/verify-setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          verificationCode: verifyCode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Invalid verification code");
        return;
      }

      toast.success("2FA enabled successfully!");
      setSetupComplete(true);
      setStep("backup");
    } catch (error) {
      toast.error("An error occurred during verification");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  }

  function downloadBackupCodes() {
    const content = `Assets Management - 2FA Backup Codes\n\n${backupCodes.join("\n")}\n\nStore these codes in a safe place. Each code can only be used once.`;
    const element = document.createElement("a");
    element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(content));
    element.setAttribute("download", "backup-codes.txt");
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success("Backup codes downloaded!");
  }

  if (setupComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 px-4">
        <div className="w-full max-w-md">
          <div className="bg-slate-800 rounded-lg shadow-xl p-8 border border-slate-700">
            <div className="text-center">
              <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-white mb-2">Setup Complete!</h2>
              <p className="text-slate-300 mb-6">
                Two-factor authentication has been enabled on your account.
              </p>
              <a
                href="/auth/login"
                className="inline-block bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-6 rounded-lg transition-colors"
              >
                Go to Login
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Enable 2FA</h1>
          <p className="text-slate-400">Secure your account with Google Authenticator</p>
        </div>

        {/* Setup Card */}
        <div className="bg-slate-800 rounded-lg shadow-xl p-8 border border-slate-700">
          {/* Step 1: Scan QR Code */}
          {step === "scan" && (
            <div className="space-y-6">
              <div className="bg-slate-700 p-4 rounded-lg text-center">
                <p className="text-sm text-slate-400 mb-4">
                  Scan this QR code with Google Authenticator, Microsoft Authenticator, or Authy:
                </p>
                {qrCode && (
                  <div className="bg-white p-4 rounded-lg inline-block">
                    <img src={qrCode} alt="QR Code" className="h-56 w-56" />
                  </div>
                )}
              </div>

              <div className="bg-slate-700 p-4 rounded-lg">
                <p className="text-xs text-slate-400 mb-2">Or enter this key manually:</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-slate-600 px-3 py-2 rounded font-mono text-sm text-white break-all">
                    {secret}
                  </code>
                  <button
                    onClick={() => copyToClipboard(secret)}
                    className="bg-slate-600 hover:bg-slate-500 p-2 rounded transition-colors"
                    title="Copy secret"
                  >
                    <Copy className="h-4 w-4 text-slate-300" />
                  </button>
                </div>
              </div>

              <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-4 flex gap-3">
                <AlertCircle className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-200">
                  Save your secret key in a safe place. You'll need it to recover your account if you lose access to your authenticator app.
                </p>
              </div>

              <button
                onClick={() => setStep("verify")}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 rounded-lg transition-colors"
              >
                Continue
              </button>
            </div>
          )}

          {/* Step 2: Verify Code */}
          {step === "verify" && (
            <div className="space-y-6">
              <div>
                <label htmlFor="verifyCode" className="block text-sm font-medium text-slate-200 mb-2">
                  Enter 6-digit code from your authenticator app:
                </label>
                <input
                  id="verifyCode"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="000000"
                  className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white text-center text-2xl tracking-widest font-mono placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                />
              </div>

              <button
                onClick={handleVerify}
                disabled={loading || verifyCode.length !== 6}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2 rounded-lg transition-colors"
              >
                {loading ? "Verifying..." : "Verify Code"}
              </button>

              <button
                onClick={() => setStep("scan")}
                className="w-full text-slate-400 hover:text-slate-300 font-medium py-2 transition-colors"
              >
                Back
              </button>
            </div>
          )}

          {/* Step 3: Backup Codes */}
          {step === "backup" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Save Your Backup Codes</h3>
                <p className="text-sm text-slate-400 mb-4">
                  Save these codes in a secure location. Each code can be used once if you lose access to your authenticator app.
                </p>
              </div>

              <div className="bg-slate-700 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-2">
                  {backupCodes.map((code, index) => (
                    <div
                      key={index}
                      className="bg-slate-600 px-3 py-2 rounded font-mono text-sm text-slate-200 text-center"
                    >
                      {code}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={downloadBackupCodes}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download
                </button>
                <button
                  onClick={() => copyToClipboard(backupCodes.join("\n"))}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy
                </button>
              </div>

              <a
                href="/auth/login"
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 rounded-lg transition-colors text-center block"
              >
                Setup Complete - Go to Login
              </a>
            </div>
          )}
        </div>

        {/* Progress Indicator */}
        <div className="mt-6 flex justify-center gap-2">
          <div
            className={`h-2 w-8 rounded-full transition-colors ${
              step === "scan" ? "bg-purple-600" : "bg-slate-600"
            }`}
          />
          <div
            className={`h-2 w-8 rounded-full transition-colors ${
              step === "verify" ? "bg-purple-600" : "bg-slate-600"
            }`}
          />
          <div
            className={`h-2 w-8 rounded-full transition-colors ${
              step === "backup" ? "bg-purple-600" : "bg-slate-600"
            }`}
          />
        </div>
      </div>
    </div>
  );
}
