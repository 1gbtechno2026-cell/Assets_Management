import { NextRequest, NextResponse } from "next/server";
import { verifyTOTPToken, useBackupCode, decryptBackupCodes } from "@/lib/auth/totp";
import { createSession } from "@/lib/auth/session";

// Mock user 2FA database - will be replaced with Prisma
// This would be fetched from database in production
const USERS_2FA_DATA: Record<
  string,
  {
    email: string;
    encryptedSecret: string;
    encryptedBackupCodes: string;
    twoFactorEnabled: boolean;
  }
> = {
  "admin@company.com": {
    email: "admin@company.com",
    encryptedSecret: "", // Will be set when user enables 2FA
    encryptedBackupCodes: "",
    twoFactorEnabled: false,
  },
  "manager@company.com": {
    email: "manager@company.com",
    encryptedSecret: "",
    encryptedBackupCodes: "",
    twoFactorEnabled: false,
  },
  "employee@company.com": {
    email: "employee@company.com",
    encryptedSecret: "",
    encryptedBackupCodes: "",
    twoFactorEnabled: false,
  },
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, code, method } = body;

    if (!email || !code || !method) {
      return NextResponse.json(
        { error: "Email, code, and method are required" },
        { status: 400 }
      );
    }

    // Get user 2FA data
    const user2FA = USERS_2FA_DATA[email.toLowerCase()];

    if (!user2FA || !user2FA.twoFactorEnabled) {
      return NextResponse.json(
        { error: "2FA not enabled for this user" },
        { status: 400 }
      );
    }

    let isValid = false;

    if (method === "totp") {
      // Verify TOTP code
      isValid = verifyTOTPToken(user2FA.encryptedSecret, code);
    } else if (method === "backup") {
      // Verify backup code
      try {
        const backupCodes = decryptBackupCodes(user2FA.encryptedBackupCodes);
        isValid = backupCodes.includes(code.toUpperCase());

        if (isValid) {
          // Remove used backup code
          const result = useBackupCode(user2FA.encryptedBackupCodes, code);
          if (result.used) {
            user2FA.encryptedBackupCodes = result.remaining;
            // In production, save updated backup codes to database
          }
        }
      } catch (error) {
        console.error("Backup code verification error:", error);
        isValid = false;
      }
    }

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid 2FA code" },
        { status: 401 }
      );
    }

    // Create session
    await createSession({
      userId: email, // In production, use actual user ID
      email,
      role: "user", // In production, fetch from database
    });

    return NextResponse.json(
      {
        success: true,
        message: "2FA verified successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("2FA verification error:", error);
    return NextResponse.json(
      { error: "Failed to verify 2FA code" },
      { status: 500 }
    );
  }
}
