import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { canManageUsers } from "@/lib/auth/rbac";

// Mock users database
const MOCK_USERS = [
  {
    id: "1",
    email: "admin@company.com",
    name: "Admin User",
    role: "admin",
    department: "IT",
    twoFactorEnabled: false,
    createdAt: "2026-12-08",
  },
  {
    id: "2",
    email: "manager@company.com",
    name: "Manager User",
    role: "manager",
    department: "Accounts",
    twoFactorEnabled: false,
    createdAt: "2026-12-08",
  },
  {
    id: "3",
    email: "employee@company.com",
    name: "Employee User",
    role: "employee",
    department: "HR",
    twoFactorEnabled: false,
    createdAt: "2026-12-08",
  },
];

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check if user has permission to manage users
    if (!canManageUsers(session.role as any)) {
      return NextResponse.json(
        { error: "Forbidden: You don't have permission to manage users" },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        users: MOCK_USERS,
        total: MOCK_USERS.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get users error:", error);
    return NextResponse.json(
      { error: "Failed to get users" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check if user has permission to manage users
    if (!canManageUsers(session.role as any)) {
      return NextResponse.json(
        { error: "Forbidden: You don't have permission to manage users" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { email, name, role, department } = body;

    if (!email || !name || !role) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if user already exists
    if (MOCK_USERS.some((u) => u.email === email)) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 }
      );
    }

    const newUser = {
      id: `user-${Date.now()}`,
      email,
      name,
      role,
      department: department || "IT",
      twoFactorEnabled: false,
      createdAt: new Date().toISOString().split("T")[0],
    };

    MOCK_USERS.push(newUser);

    return NextResponse.json(
      {
        success: true,
        user: newUser,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create user error:", error);
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}
