import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { connectDB } from "@/lib/db";
import Customer from "@/models/Customer";

export async function POST(req: NextRequest) {
  await connectDB();
  const formData = await req.formData();
  const file = formData.get("file") as File;
  if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows: any[] = XLSX.utils.sheet_to_json(sheet);

  let imported = 0, skipped = 0, errors: string[] = [];

  for (const row of rows) {
    const name = row.Name || row.name || "";
    const mobile = String(row.Mobile || row.mobile || row.Phone || row.phone || "").trim();
    const address = row.Address || row.address || "";
    const district = row.District || row.district || "";

    if (!name || !mobile) { errors.push(`Row skipped: missing name or mobile`); skipped++; continue; }

    const existing = await Customer.findOne({ mobile });
    if (existing) { skipped++; continue; }

    await Customer.create({ name, mobile, address, district });
    imported++;
  }

  return NextResponse.json({ imported, skipped, errors, total: rows.length });
}
