import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Customer from "@/models/Customer";
import Sale from "@/models/Sale";
import Product from "@/models/Product";

export async function GET() {
  await connectDB();
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const days15 = new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000);

  const [totalCustomers, todaySales, monthSales, allTimeSales, lowStockProducts, followUpCustomers, recentSales] = await Promise.all([
    Customer.countDocuments(),
    Sale.aggregate([{ $match: { date: { $gte: todayStart } } }, { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } }]),
    Sale.aggregate([{ $match: { date: { $gte: monthStart } } }, { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } }]),
    Sale.aggregate([{ $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } }]),
    Product.find({ $expr: { $lte: ["$currentQuantity", "$lowStockThreshold"] } }).populate("category"),
    Customer.countDocuments({ lastPurchaseDate: { $lte: days15 }, totalPurchases: { $gt: 0 } }),
    Sale.find().populate("customer", "name mobile").sort({ date: -1 }).limit(10),
  ]);

  // Monthly growth
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
  const lastMonthSales = await Sale.aggregate([
    { $match: { date: { $gte: lastMonthStart, $lte: lastMonthEnd } } },
    { $group: { _id: null, total: { $sum: "$total" } } },
  ]);

  const thisMonthRev = monthSales[0]?.total || 0;
  const lastMonthRev = lastMonthSales[0]?.total || 0;
  const growth = lastMonthRev > 0 ? ((thisMonthRev - lastMonthRev) / lastMonthRev * 100).toFixed(1) : 0;

  return NextResponse.json({
    totalCustomers,
    todaySalesCount: todaySales[0]?.count || 0,
    todaySalesTotal: todaySales[0]?.total || 0,
    monthSalesCount: monthSales[0]?.count || 0,
    monthSalesTotal: monthSales[0]?.total || 0,
    totalRevenue: allTimeSales[0]?.total || 0,
    lowStockProducts,
    followUpCustomers,
    recentSales,
    growth,
  });
}
