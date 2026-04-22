import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const filter: any = {};
  if (category) filter.category = category;
  const products = await Product.find(filter).populate("category").sort({ name: 1 });
  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();
  body.currentQuantity = body.storedQuantity || 0;
  const product = await Product.create(body);
  return NextResponse.json(product, { status: 201 });
}
