import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Category from "@/models/Category";

async function seed() {
  await connectDB();
  const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (!existing) {
    const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD || "admin123", 12);
    await User.create({ email: process.env.ADMIN_EMAIL || "admin@honeycrm.com", password: hashed, name: "Admin" });
  }
  const defaultCategories = ["Honey", "Mustard Oil", "Ghee", "Black Seed Oil"];
  for (const cat of defaultCategories) {
    await Category.findOneAndUpdate({ name: cat }, { name: cat }, { upsert: true });
  }
  return NextResponse.json({ message: "Seeded successfully" });
}

export async function GET() { return seed(); }
export async function POST() { return seed(); }
