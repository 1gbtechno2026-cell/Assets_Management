import speakeasy from "speakeasy";
import QRCode from "qrcode";
import { encryptData, decryptData } from "./crypto";

const APP_NAME = "Assets Management";

export async function generateTOTPSecret(email: string) {
  const secret = speakeasy.generateSecret({
    name: `${APP_NAME} (${email})`,
    issuer: APP_NAME,
    length: 32,
  });

  return {
    secret: secret.base32,
    qrCode: secret.otpauth_url,
  };
}

export async function generateQRCode(otpAuthUrl: string): Promise<string> {
  try {
    const qrCode = await QRCode.toDataURL(otpAuthUrl);
    return qrCode;
  } catch (error) {
    console.error("Failed to generate QR code:", error);
    throw error;
  }
}

export function verifyTOTPToken(secret: string, token: string): boolean {
  try {
    const isValid = speakeasy.totp.verify({
      secret,
      encoding: "base32",
      token,
      window: 2, // Allow 2 time windows (±60 seconds)
    });

    return isValid;
  } catch (error) {
    console.error("TOTP verification error:", error);
    return false;
  }
}

export function generateBackupCodes(count: number = 10): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    // Generate 8-character alphanumeric codes
    const code = Math.random().toString(36).substring(2, 10).toUpperCase();
    codes.push(code);
  }
  return codes;
}

export function encryptTOTPSecret(secret: string): string {
  return encryptData(secret);
}

export function decryptTOTPSecret(encryptedSecret: string): string {
  return decryptData(encryptedSecret);
}

export function encryptBackupCodes(codes: string[]): string {
  return encryptData(JSON.stringify(codes));
}

export function decryptBackupCodes(encryptedCodes: string): string[] {
  const decrypted = decryptData(encryptedCodes);
  return JSON.parse(decrypted);
}

export function useBackupCode(encryptedCodes: string, codeToUse: string): { used: boolean; remaining: string } {
  try {
    const codes = decryptBackupCodes(encryptedCodes);
    const index = codes.indexOf(codeToUse.toUpperCase());

    if (index === -1) {
      return { used: false, remaining: encryptedCodes };
    }

    // Remove used code
    codes.splice(index, 1);
    const remaining = encryptBackupCodes(codes);

    return { used: true, remaining };
  } catch (error) {
    console.error("Error using backup code:", error);
    return { used: false, remaining: encryptedCodes };
  }
}
