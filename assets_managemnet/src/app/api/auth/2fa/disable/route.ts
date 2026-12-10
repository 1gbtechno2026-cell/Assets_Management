import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  try {
    // Check if user is logged in
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { password } = body;

    if (!password) {
      return NextResponse.json(
        { error: "Password is required to disable 2FA" },
        { status: 400 }
      );
    }

    // In production, verify password before disabling 2FA
    // This would query the database and verify the password

    // For now, just return success
    // In production, update user in database:
    // UPDATE users SET twoFactorEnabled = false, totpSecret = NULL, backupCodes = NULL WHERE id = ?

    return NextResponse.json(
      {
        success: true,
        message: "2FA disabled successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Disable 2FA error:", error);
    return NextResponse.json(
      { error: "Failed to disable 2FA" },
      { status: 500 }
    );
  }
}
