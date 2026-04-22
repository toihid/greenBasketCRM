import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { connectDB } from "@/lib/db";
import Sale from "@/models/Sale";
import Customer from "@/models/Customer";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "sales";
  const format = searchParams.get("format") || "xlsx";
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  let data: any[] = [];

  if (type === "sales") {
    const filter: any = {};
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to + "T23:59:59");
    }
    const sales = await Sale.find(filter).populate("customer", "name mobile district").sort({ date: -1 });
    data = sales.map((s: any) => ({
      Date: new Date(s.date).toLocaleDateString(),
      Customer: s.customer?.name || "",
      Mobile: s.customer?.mobile || "",
      District: s.customer?.district || "",
      Items: s.items.map((i: any) => `${i.productName} x${i.quantity}`).join(", "),
      Subtotal: s.subtotal,
      Discount: s.discount,
      Total: s.total,
    }));
  } else if (type === "customers") {
    const customers = await Customer.find().sort({ name: 1 });
    data = customers.map((c: any) => ({
      Name: c.name,
      Mobile: c.mobile,
      Address: c.address,
      District: c.district,
      "Total Purchases": c.totalPurchases,
      "Total Spent": c.totalSpent,
      "Last Purchase": c.lastPurchaseDate ? new Date(c.lastPurchaseDate).toLocaleDateString() : "Never",
    }));
  }

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Report");

  const buf = XLSX.write(wb, { type: "buffer", bookType: format === "csv" ? "csv" : "xlsx" });
  const contentType = format === "csv" ? "text/csv" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

  return new NextResponse(buf, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename=report.${format === "csv" ? "csv" : "xlsx"}`,
    },
  });
}
