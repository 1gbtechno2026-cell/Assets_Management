import { PrismaClient } from "@prisma/client";
import bcryptjs from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create departments
  const hrDept = await prisma.department.upsert({
    where: { name: "HR" },
    update: {},
    create: { name: "HR" },
  });

  const accountsDept = await prisma.department.upsert({
    where: { name: "Accounts" },
    update: {},
    create: { name: "Accounts" },
  });

  const itDept = await prisma.department.upsert({
    where: { name: "IT" },
    update: {},
    create: { name: "IT" },
  });

  // Create permissions first
  const permissions = [
    "manage:users",
    "manage:roles",
    "manage:department_users",
    "create:emails",
    "edit:emails",
    "delete:emails",
    "create:own_emails",
    "edit:own_emails",
    "view:all",
    "view:department",
    "view:own_emails",
  ];

  for (const perm of permissions) {
    await prisma.permission.upsert({
      where: { name: perm },
      update: {},
      create: { name: perm },
    });
  }

  // Create roles
  const adminRole = await prisma.role.upsert({
    where: { name: "admin" },
    update: {},
    create: {
      name: "admin",
      description: "Administrator - Full access",
      permissions: {
        connect: [
          { name: "manage:users" },
          { name: "manage:roles" },
          { name: "create:emails" },
          { name: "edit:emails" },
          { name: "delete:emails" },
          { name: "view:all" },
        ],
      },
    },
  });

  const managerRole = await prisma.role.upsert({
    where: { name: "manager" },
    update: {},
    create: {
      name: "manager",
      description: "Manager - Department level access",
      permissions: {
        connect: [
          { name: "manage:department_users" },
          { name: "create:emails" },
          { name: "edit:emails" },
          { name: "delete:emails" },
          { name: "view:department" },
        ],
      },
    },
  });

  const employeeRole = await prisma.role.upsert({
    where: { name: "employee" },
    update: {},
    create: {
      name: "employee",
      description: "Employee - Own records only",
      permissions: {
        connect: [
          { name: "create:own_emails" },
          { name: "edit:own_emails" },
          { name: "view:own_emails" },
        ],
      },
    },
  });

  const viewerRole = await prisma.role.upsert({
    where: { name: "viewer" },
    update: {},
    create: {
      name: "viewer",
      description: "Viewer - Read-only access",
      permissions: {
        connect: [
          { name: "view:department" },
        ],
      },
    },
  });


  // Create admin user
  const hashedPassword = await bcryptjs.hash("Admin@123", 12);
  await prisma.user.upsert({
    where: { email: "admin@company.com" },
    update: {},
    create: {
      email: "admin@company.com",
      name: "Admin User",
      password: hashedPassword,
      roleId: adminRole.id,
      departmentId: itDept.id,
    },
  });

  // Create manager user
  const managerPassword = await bcryptjs.hash("Manager@123", 12);
  await prisma.user.upsert({
    where: { email: "manager@company.com" },
    update: {},
    create: {
      email: "manager@company.com",
      name: "Manager User",
      password: managerPassword,
      roleId: managerRole.id,
      departmentId: accountsDept.id,
    },
  });

  // Create employee user
  const employeePassword = await bcryptjs.hash("Employee@123", 12);
  await prisma.user.upsert({
    where: { email: "employee@company.com" },
    update: {},
    create: {
      email: "employee@company.com",
      name: "Employee User",
      password: employeePassword,
      roleId: employeeRole.id,
      departmentId: hrDept.id,
    },
  });

  console.log("✅ Database seeded successfully!");
  console.log("\n📝 Test Credentials:");
  console.log("Admin:    admin@company.com / Admin@123");
  console.log("Manager:  manager@company.com / Manager@123");
  console.log("Employee: employee@company.com / Employee@123");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
