import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB, disconnectDB } from "../config/db";
import "../config/env";
import { User } from "../models";
import { BCRYPT_SALT_ROUNDS } from "../modules/auth/auth.service";

const seedAdminEnvSchema = z.object({
  ADMIN_NAME: z
    .string()
    .trim()
    .min(2, "ADMIN_NAME must be at least 2 characters")
    .max(100, "ADMIN_NAME cannot exceed 100 characters"),
  ADMIN_EMAIL: z
    .string()
    .trim()
    .email("ADMIN_EMAIL must be a valid email address")
    .toLowerCase(),
  ADMIN_PASSWORD: z
    .string()
    .min(8, "ADMIN_PASSWORD must be at least 8 characters")
    .max(128, "ADMIN_PASSWORD cannot exceed 128 characters"),
});

const seedAdmin = async (): Promise<void> => {
  const parsed = seedAdminEnvSchema.safeParse({
    ADMIN_NAME: process.env.ADMIN_NAME,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  });

  if (!parsed.success) {
    console.error(
      "Missing or invalid Admin seed environment variables:",
      parsed.error.flatten().fieldErrors
    );
    process.exitCode = 1;
    return;
  }

  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = parsed.data;

  try {
    await connectDB();

    if (mongoose.connection.readyState !== 1) {
      throw new Error("MongoDB connection is not active");
    }

    const existingByEmail = await User.findOne({ email: ADMIN_EMAIL }).select(
      "email role isActive"
    );
    if (existingByEmail) {
      console.log(
        `Admin seed skipped: account already exists for ${existingByEmail.email} (role: ${existingByEmail.role})`
      );
      return;
    }

    const existingAdmin = await User.findOne({ role: "admin" }).select(
      "email isActive"
    );
    if (existingAdmin) {
      console.log(
        `Admin seed skipped: initial Admin account already exists (${existingAdmin.email})`
      );
      return;
    }

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, BCRYPT_SALT_ROUNDS);

    const admin = await User.create({
      fullName: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: "admin",
      isActive: true,
    });

    console.log(
      `Initial Admin account created: ${admin.email} (role: ${admin.role}, isActive: ${admin.isActive})`
    );
  } finally {
    await disconnectDB().catch(() => undefined);
  }
};

seedAdmin().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to seed initial Admin account: ${message}`);
  process.exit(1);
});
