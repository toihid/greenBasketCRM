import mongoose, { Schema, models } from "mongoose";

const SaleSchema = new Schema({
  customer: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
  items: [{
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    productName: String,
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    total: { type: Number, required: true },
  }],
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  comment: { type: String, default: "" },
  date: { type: Date, default: Date.now },
  needsFollowUp: { type: Boolean, default: false },
}, { timestamps: true });

export default models.Sale || mongoose.model("Sale", SaleSchema);
