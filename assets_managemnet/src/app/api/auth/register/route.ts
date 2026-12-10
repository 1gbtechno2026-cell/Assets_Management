import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/password";

// Mock user database
let REGISTERED_USERS: Array<{
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: string;
  roleId: string;
}> = [];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, name, password, confirmPassword } = body;

    // Validate input
    if (!email || !name || !password || !confirmPassword) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords don't match" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    // Check if user already exists (including mock users)
    if (
      REGISTERED_USERS.some((u) => u.email.toLowerCase() === email.toLowerCase())
    ) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 }
      );
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create new user
    const newUser = {
      id: `user-${Date.now()}`,
      email,
      name,
      passwordHash,
      role: "employee",
      roleId: "role-employee",
    };

    REGISTERED_USERS.push(newUser);

    return NextResponse.json(
      {
        success: true,
        message: "User registered successfully",
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "An error occurred during registration" },
      { status: 500 }
    );
  }
}
