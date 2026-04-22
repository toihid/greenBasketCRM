import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Customer from "@/models/Customer";
import Sale from "@/models/Sale";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const customer = await Customer.findById(params.id);
  if (!customer) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const sales = await Sale.find({ customer: params.id }).sort({ date: -1 }).populate("items.product");
  const productCounts: Record<string, number> = {};
  let totalQty = 0;
  sales.forEach((s: any) => s.items.forEach((item: any) => {
    const name = item.productName || "Unknown";
    productCounts[name] = (productCounts[name] || 0) + item.quantity;
    totalQty += item.quantity;
  }));
  const favoriteProducts = Object.entries(productCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, qty]) => ({ name, qty }));
  const avgOrderQty = sales.length > 0 ? totalQty / sales.length : 0;

  return NextResponse.json({ customer, sales, favoriteProducts, avgOrderQty });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const body = await req.json();
  const existing = await Customer.findOne({ mobile: body.mobile, _id: { $ne: params.id } });
  if (existing) return NextResponse.json({ error: "Mobile number already exists" }, { status: 400 });
  const customer = await Customer.findByIdAndUpdate(params.id, body, { new: true });
  return NextResponse.json(customer);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  await Customer.findByIdAndDelete(params.id);
  return NextResponse.json({ message: "Deleted" });
}
