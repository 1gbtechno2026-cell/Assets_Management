import { NextRequest, NextResponse } from "next/server";
import { generateTOTPSecret, generateQRCode, generateBackupCodes } from "@/lib/auth/totp";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Generate TOTP secret and QR code
    const { secret, qrCode } = await generateTOTPSecret(email);

    // Generate QR code image
    const qrImage = await generateQRCode(qrCode);

    // Generate backup codes
    const backupCodes = generateBackupCodes(10);

    return NextResponse.json(
      {
        secret,
        qrCode: qrImage,
        backupCodes,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("2FA setup error:", error);
    return NextResponse.json(
      { error: "Failed to setup 2FA" },
      { status: 500 }
    );
  }
}
