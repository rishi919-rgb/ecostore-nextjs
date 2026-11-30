import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IRevenueEntry extends Document {
  order: mongoose.Types.ObjectId;
  type: "SALE" | "REFUND";
  amount: number;
  createdAt: Date;
  updatedAt: Date;
}

const revenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

revenueEntrySchema.index({ createdAt: -1 });
revenueEntrySchema.index({ order: 1, type: 1 });

export const RevenueEntry: Model<IRevenueEntry> =
  mongoose.models.RevenueEntry ||
  mongoose.model<IRevenueEntry>("RevenueEntry", revenueEntrySchema);
