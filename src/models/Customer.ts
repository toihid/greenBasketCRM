import mongoose, { Schema, models } from "mongoose";

const CustomerSchema = new Schema({
  name: { type: String, required: true },
  mobile: { type: String, required: true, unique: true },
  address: { type: String, default: "" },
  district: { type: String, default: "" },
  notes: { type: String, default: "" },
  totalPurchases: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  lastPurchaseDate: { type: Date, default: null },
}, { timestamps: true });

CustomerSchema.index({ name: "text", mobile: "text", district: "text" });

export default models.Customer || mongoose.model("Customer", CustomerSchema);
