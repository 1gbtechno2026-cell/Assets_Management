import { NextRequest, NextResponse } from "next/server";
import { hashPassword, comparePassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";

// Mock user database - will be replaced with Prisma
const MOCK_USERS = [
  {
    id: "user-1",
    email: "admin@company.com",
    name: "Admin User",
    passwordHash: "", // Will be set on first run
    role: "admin",
    roleId: "role-admin",
    twoFactorEnabled: false,
    departmentId: "dept-it",
  },
  {
    id: "user-2",
    email: "manager@company.com",
    name: "Manager User",
    passwordHash: "",
    role: "manager",
    roleId: "role-manager",
    twoFactorEnabled: false,
    departmentId: "dept-accounts",
  },
  {
    id: "user-3",
    email: "employee@company.com",
    name: "Employee User",
    passwordHash: "",
    role: "employee",
    roleId: "role-employee",
    twoFactorEnabled: false,
    departmentId: "dept-hr",
  },
];

// Initialize passwords on startup (hashed version of test passwords)
let initialized = false;
async function initializeMockUsers() {
  if (initialized) return;

  MOCK_USERS[0].passwordHash = await hashPassword("Admin@123");
  MOCK_USERS[1].passwordHash = await hashPassword("Manager@123");
  MOCK_USERS[2].passwordHash = await hashPassword("Employee@123");

  initialized = true;
}

export async function POST(request: NextRequest) {
  try {
    await initializeMockUsers();

    const body = await request.json();
    const { email, password, twoFactorCode } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find user
    const user = MOCK_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Check password
    const passwordValid = await comparePassword(password, user.passwordHash);
    if (!passwordValid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Check if 2FA is enabled
    if (user.twoFactorEnabled && !twoFactorCode) {
      return NextResponse.json(
        {
          success: true,
          requiresTwoFactor: true,
          message: "2FA code required"
        },
        { status: 200 }
      );
    }

    // Create session
    await createSession({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          departmentId: user.departmentId,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "An error occurred during login" },
      { status: 500 }
    );
  }
}
