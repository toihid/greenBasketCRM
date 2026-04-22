import mongoose, { Schema, models } from "mongoose";

const ProductSchema = new Schema({
  category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
  name: { type: String, required: true },
  unit: { type: String, enum: ["kg", "liter", "pcs"], default: "kg" },
  storedQuantity: { type: Number, default: 0 },
  currentQuantity: { type: Number, default: 0 },
  buyingPrice: { type: Number, required: true },
  sellingPrice: { type: Number, required: true },
  lowStockThreshold: { type: Number, default: 5 },
}, { timestamps: true });

export default models.Product || mongoose.model("Product", ProductSchema);
