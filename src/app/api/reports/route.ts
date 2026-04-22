import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Sale from "@/models/Sale";
import Customer from "@/models/Customer";
import Product from "@/models/Product";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "sales";
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const district = searchParams.get("district");

  const dateFilter: any = {};
  if (from) dateFilter.$gte = new Date(from);
  if (to) dateFilter.$lte = new Date(to + "T23:59:59");

  if (type === "sales") {
    const match: any = {};
    if (from || to) match.date = dateFilter;
    const sales = await Sale.aggregate([
      { $match: match },
      { $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
        totalRevenue: { $sum: "$total" },
        totalSales: { $sum: 1 },
        totalQuantity: { $sum: { $sum: "$items.quantity" } },
      }},
      { $sort: { _id: -1 } },
    ]);
    const summary = await Sale.aggregate([
      { $match: match },
      { $group: { _id: null, totalRevenue: { $sum: "$total" }, totalSales: { $sum: 1 }, totalQuantity: { $sum: { $sum: "$items.quantity" } } } },
    ]);
    return NextResponse.json({ daily: sales, summary: summary[0] || { totalRevenue: 0, totalSales: 0, totalQuantity: 0 } });
  }

  if (type === "products") {
    const match: any = {};
    if (from || to) match.date = dateFilter;
    const bestSelling = await Sale.aggregate([
      { $match: match },
      { $unwind: "$items" },
      { $group: { _id: "$items.productName", totalQty: { $sum: "$items.quantity" }, totalRevenue: { $sum: "$items.total" } } },
      { $sort: { totalQty: -1 } },
    ]);
    const lowStock = await Product.find({ $expr: { $lte: ["$currentQuantity", "$lowStockThreshold"] } }).populate("category");
    return NextResponse.json({ bestSelling, lowStock });
  }

  if (type === "customers") {
    const topByValue = await Customer.find().sort({ totalSpent: -1 }).limit(20);
    const topByFrequency = await Customer.find().sort({ totalPurchases: -1 }).limit(20);
    const days = parseInt(searchParams.get("inactiveDays") || "30");
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const inactive = await Customer.find({ lastPurchaseDate: { $lte: cutoff }, totalPurchases: { $gt: 0 } }).sort({ lastPurchaseDate: 1 });
    const thisMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const newCustomers = await Customer.find({ createdAt: { $gte: thisMonth } }).sort({ createdAt: -1 });
    return NextResponse.json({ topByValue, topByFrequency, inactive, newCustomers });
  }

  if (type === "location") {
    const match: any = {};
    if (from || to) match.date = dateFilter;
    if (district) match["customerData.district"] = { $regex: district, $options: "i" };
    const locationSales = await Sale.aggregate([
      { $match: from || to ? { date: dateFilter } : {} },
      { $lookup: { from: "customers", localField: "customer", foreignField: "_id", as: "customerData" } },
      { $unwind: "$customerData" },
      ...(district ? [{ $match: { "customerData.district": { $regex: district, $options: "i" } } }] : []),
      { $group: { _id: "$customerData.district", totalSales: { $sum: 1 }, totalRevenue: { $sum: "$total" }, totalQty: { $sum: { $sum: "$items.quantity" } } } },
      { $sort: { totalRevenue: -1 } },
    ]);
    return NextResponse.json({ locationSales });
  }

  if (type === "insights") {
    const totalCustomers = await Customer.countDocuments({ totalPurchases: { $gt: 0 } });
    const repeatCustomers = await Customer.countDocuments({ totalPurchases: { $gte: 2 } });
    const repeatRate = totalCustomers > 0 ? ((repeatCustomers / totalCustomers) * 100).toFixed(1) : 0;

    const avgOrder = await Sale.aggregate([
      { $group: { _id: null, avgTotal: { $avg: "$total" }, avgQty: { $avg: { $sum: "$items.quantity" } } } },
    ]);

    // Monthly trend
    const trend = await Sale.aggregate([
      { $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$date" } },
        revenue: { $sum: "$total" },
        sales: { $sum: 1 },
      }},
      { $sort: { _id: -1 } },
      { $limit: 12 },
    ]);

    return NextResponse.json({
      repeatRate,
      totalCustomers,
      repeatCustomers,
      avgOrderValue: avgOrder[0]?.avgTotal?.toFixed(0) || 0,
      avgOrderQty: avgOrder[0]?.avgQty?.toFixed(1) || 0,
      monthlyTrend: trend.reverse(),
    });
  }

  return NextResponse.json({ error: "Invalid report type" }, { status: 400 });
}
