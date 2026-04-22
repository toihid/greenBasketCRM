import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Sale from "@/models/Sale";
import Product from "@/models/Product";
import Customer from "@/models/Customer";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const customerId = searchParams.get("customer");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const filter: any = {};
  if (customerId) filter.customer = customerId;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to + "T23:59:59");
  }

  const total = await Sale.countDocuments(filter);
  const sales = await Sale.find(filter)
    .populate("customer", "name mobile district")
    .populate("items.product", "name unit")
    .sort({ date: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  return NextResponse.json({ sales, total, pages: Math.ceil(total / limit) });
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();

  // Reduce stock for each item
  for (const item of body.items) {
    const product = await Product.findById(item.product);
    if (!product) return NextResponse.json({ error: `Product not found` }, { status: 400 });
    if (product.currentQuantity < item.quantity) {
      return NextResponse.json({ error: `Insufficient stock for ${product.name}` }, { status: 400 });
    }
    await Product.findByIdAndUpdate(item.product, { $inc: { currentQuantity: -item.quantity } });
    item.productName = product.name;
  }

  const sale = await Sale.create(body);

  // Update customer stats
  await Customer.findByIdAndUpdate(body.customer, {
    $inc: { totalPurchases: 1, totalSpent: body.total },
    lastPurchaseDate: new Date(),
  });

  return NextResponse.json(sale, { status: 201 });
}
