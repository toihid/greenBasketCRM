import mongoose, { Schema, models } from "mongoose";

const FollowUpSchema = new Schema({
  customer: { type: Schema.Types.ObjectId, ref: "Customer", required: true },
  type: { type: String, enum: ["no_purchase_15", "no_purchase_30", "refill_due", "manual"], required: true },
  status: { type: String, enum: ["pending", "called", "completed"], default: "pending" },
  callNotes: { type: String, default: "" },
  dueDate: { type: Date, default: Date.now },
  completedDate: { type: Date, default: null },
}, { timestamps: true });

export default models.FollowUp || mongoose.model("FollowUp", FollowUpSchema);
