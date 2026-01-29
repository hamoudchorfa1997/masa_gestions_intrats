import mongoose, { Schema, Document } from "mongoose";

export interface IReconciliation extends Document {
  saleId: mongoose.Types.ObjectId;
  bankTransactionId?: mongoose.Types.ObjectId;
  invoiceNumber: string;
  expectedAmount: number;
  paidAmount: number;
  difference: number;
  status: "MATCHED" | "UNDERPAID" | "OVERPAID" | "UNPAID";
  comment?: string;
  validatedBy?: mongoose.Types.ObjectId;
  validatedAt?: Date;
}
const ReconciliationSchema = new Schema<IReconciliation>(
  {
    saleId: {
      type: Schema.Types.ObjectId,
      ref: "Sale",
      required: true,
      index: true,
    },
    bankTransactionId: {
      type: Schema.Types.ObjectId,
      ref: "BankTransaction",
      required: false,
    },
    invoiceNumber: {
      type: String,
      required: true,
      index: true,
    },
    expectedAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paidAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    difference: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["MATCHED", "UNDERPAID", "OVERPAID", "UNPAID"],
      required: true,
      index: true,
    },
    comment: {
      type: String,
      required: false,
    },
    validatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    validatedAt: {
      type: Date,
      required: false,
    },
  },
  {
    timestamps: true,
  },
);

// Une seule réconciliation active par facture
ReconciliationSchema.index({ saleId: 1 }, { unique: true });

export default mongoose.models.Reconciliation ||
  mongoose.model<IReconciliation>("Reconciliation", ReconciliationSchema);
