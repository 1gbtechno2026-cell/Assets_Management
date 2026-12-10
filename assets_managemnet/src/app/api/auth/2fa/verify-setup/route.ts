import { NextRequest, NextResponse } from "next/server";
import { verifyTOTPToken, encryptTOTPSecret, encryptBackupCodes } from "@/lib/auth/totp";

// Mock user database - will be replaced with Prisma
const USERS_2FA: Record<
  string,
  {
    email: string;
    secret: string;
    encryptedSecret: string;
    encryptedBackupCodes: string;
    twoFactorEnabled: boolean;
  }
> = {};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, verificationCode } = body;

    if (!email || !verificationCode) {
      return NextResponse.json(
        { error: "Email and verification code are required" },
        { status: 400 }
      );
    }

    // Get the pending 2FA setup from session/cache
    // For now, we'll store it in memory (in production, use Redis or database)
    const pendingSetup = (request.headers.get("x-2fa-secret") as string) || null;

    if (!pendingSetup) {
      return NextResponse.json(
        { error: "No pending 2FA setup found. Start over." },
        { status: 400 }
      );
    }

    // Verify the TOTP token
    const isValid = verifyTOTPToken(pendingSetup, verificationCode);

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid verification code. Please try again." },
        { status: 401 }
      );
    }

    // In production, save to database via Prisma
    // For now, we're just confirming it's valid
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
      { error: "Failed to verify 2FA" },
      { status: 500 }
    );
  }
}
