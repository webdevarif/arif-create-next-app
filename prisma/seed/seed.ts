import { PrismaClient } from "@prisma/client";
import { ROLES } from "./roles"; // Ensure the path is correct
import { USERS } from "./users";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const upsertPermission = async (permission: any, roleId: number) => {
  await prisma.permission.upsert({
    where: { handle: permission.handle },
    update: {
      can_view: permission.can_view,
      can_edit: permission.can_edit,
      can_write: permission.can_write,
      can_delete: permission.can_delete,
      roleId: roleId,
    },
    create: {
      handle: permission.handle,
      can_view: permission.can_view,
      can_edit: permission.can_edit,
      can_write: permission.can_write,
      can_delete: permission.can_delete,
      roleId: roleId,
    },
  });

  console.log("Permission upserted:", permission.handle);
};

const upsertRole = async (roleData: any) => {
  const { title, handle, system, permissions } = roleData;

  // Upsert the role first
  const role = await prisma.role.upsert({
    where: { handle },
    update: { system },
    create: { title, handle, system },
  });

  console.log("Role upserted:", role);

  // Upsert each permission
  for (const permission of permissions) {
    await upsertPermission(permission, role.id);
  }

  return role;
};

const upsertUser = async (userData: any) => {
  const { first_name, last_name, email, username, password, role, phone } = userData;

  // Ensure the role exists and get its ID
  let userRole = await prisma.role.findUnique({
    where: { handle: role.handle },
  });

  if (!userRole) {
    userRole = await upsertRole(role);
  }
  
  const hashedPassword = await bcrypt.hash(password, 10);

  // Upsert the user with the associated role
  const user = await prisma.user.upsert({
    where: { email },
    update: { 
      first_name, 
      last_name, 
      username, 
      password: hashedPassword, 
      roleId: userRole.id,
      phone,
      is_active: true,
      is_superuser: false,
      plan: "Free",
      updated_at: new Date(),
    },
    create: { 
      first_name, 
      last_name, 
      email, 
      username, 
      password: hashedPassword, 
      roleId: userRole.id,
      phone,
      is_active: true,
      is_superuser: false,
      plan: "Free",
      created_at: new Date(),
      updated_at: new Date(),
    },
  });

  console.log("User upserted:", user);
};

const main = async () => {
  try {
    // USER ROLES GENERATE
    for (const roleData of ROLES) {
      await upsertRole(roleData);
    }

    // USER GENERATE
    for (const userData of USERS) {
      await upsertUser(userData);
    }
  } catch (error) {
    console.error("Error while generating seed: \n", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
};

main();
