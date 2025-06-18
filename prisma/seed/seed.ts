import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const USERS = [
  {
    first_name: "Admin",
    last_name: "User",
    email: "admin@example.com",
    username: "admin",
    password: "admin123",
    phone: "01712345678",
    is_active: true,
    is_superuser: true,
    role: "admin",
    plan: "Free"
  },
  {
    first_name: "Test",
    last_name: "User",
    email: "test@example.com",
    username: "testuser",
    password: "test123",
    phone: "01787654321",
    is_active: true,
    is_superuser: false,
    role: "user",
    plan: "Free"
  }
];

const upsertUser = async (userData: any) => {
  const { first_name, last_name, email, username, password, phone, is_active, is_superuser, role, plan } = userData;
  
  const hashedPassword = await bcrypt.hash(password, 10);

  // Upsert the user
  const user = await prisma.user.upsert({
    where: { email },
    update: { 
      first_name, 
      last_name, 
      username, 
      password: hashedPassword, 
      phone,
      is_active,
      is_superuser,
      role,
      plan,
      updated_at: new Date(),
    },
    create: { 
      first_name, 
      last_name, 
      email, 
      username, 
      password: hashedPassword, 
      phone,
      is_active,
      is_superuser,
      role,
      plan,
      created_at: new Date(),
      updated_at: new Date(),
    },
  });

  console.log("User upserted:", user.email);
};

const main = async () => {
  try {
    console.log("Starting seed...");

    // USER GENERATE
    for (const userData of USERS) {
      await upsertUser(userData);
    }

    console.log("Seed completed successfully!");
  } catch (error) {
    console.error("Error while generating seed: \n", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
};

main();
