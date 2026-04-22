import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Customer from "@/models/Customer";
import FollowUp from "@/models/FollowUp";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "all";

  const now = new Date();
  const days15 = new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000);
  const days30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  let customers: any[] = [];

  if (type === "15days" || type === "all") {
    const c = await Customer.find({
      lastPurchaseDate: { $lte: days15, $gt: days30 },
      totalPurchases: { $gt: 0 },
    }).sort({ lastPurchaseDate: 1 });
    customers.push(...c.map((cu: any) => ({ ...cu.toObject(), followUpType: "no_purchase_15" })));
  }

  if (type === "30days" || type === "all") {
    const c = await Customer.find({
      $or: [
        { lastPurchaseDate: { $lte: days30 } },
        { lastPurchaseDate: null, totalPurchases: { $gt: 0 } },
      ],
    }).sort({ lastPurchaseDate: 1 });
    customers.push(...c.map((cu: any) => ({ ...cu.toObject(), followUpType: "no_purchase_30" })));
  }

  if (type === "frequent" || type === "all") {
    const c = await Customer.find({
      totalPurchases: { $gte: 3 },
      lastPurchaseDate: { $lte: days15 },
    }).sort({ totalPurchases: -1 });
    customers.push(...c.map((cu: any) => ({ ...cu.toObject(), followUpType: "refill_due" })));
  }

  // Deduplicate by customer ID
  const seen = new Set();
  customers = customers.filter((c) => {
    const id = c._id.toString();
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });

  // Get follow-up statuses
  const followUps = await FollowUp.find({
    customer: { $in: customers.map((c) => c._id) },
    status: { $ne: "completed" },
  });
  const followUpMap = new Map(followUps.map((f: any) => [f.customer.toString(), f]));

  const result = customers.map((c) => ({
    ...c,
    followUp: followUpMap.get(c._id.toString()) || null,
  }));

  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  await connectDB();
  const body = await req.json();
  const followUp = await FollowUp.findOneAndUpdate(
    { customer: body.customer, status: { $ne: "completed" } },
    { ...body },
    { upsert: true, new: true }
  );
  return NextResponse.json(followUp);
}
