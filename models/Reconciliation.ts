import mongoose, { Schema, Document } from "mongoose";

export interface IReconciliation extends Document {
  saleId?: mongoose.Types.ObjectId;
  bankTransactionId?: mongoose.Types.ObjectId;
  invoiceNumber?: string;
  expectedAmount: number;
  paidAmount: number;
  difference: number;
  status:
    | "MATCHED"
    | "UNDERPAID"
    | "OVERPAID"
    | "PARTIALLY_PAID"
    | "UNPAID"
    | "UNMATCHED_BANK_TRANSACTION";
  isValidated: boolean;
  comment?: string;
  validatedBy?: mongoose.Types.ObjectId;
  validatedAt?: Date;
}
const ReconciliationSchema = new Schema<IReconciliation>(
  {
    saleId: {
      type: Schema.Types.ObjectId,
      ref: "Sale",
      required: false,
      index: true,
    },
    bankTransactionId: {
      type: Schema.Types.ObjectId,
      ref: "BankTransaction",
      required: false,
      index: true,
    },
    invoiceNumber: {
      type: String,
      required: false,
      index: true,
    },
    expectedAmount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    paidAmount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    difference: {
      type: Number,
      required: true,
      default: 0,
    },
    status: {
      type: String,
      enum: [
        "MATCHED",
        "UNDERPAID",
        "OVERPAID",
        "PARTIALLY_PAID",
        "UNPAID",
        "UNMATCHED_BANK_TRANSACTION",
      ],
      required: true,
      index: true,
    },
    isValidated: {
      type: Boolean,
      required: true,
      default: false,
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

// Indexes pour optimiser les recherches
ReconciliationSchema.index({ saleId: 1, status: 1 });
ReconciliationSchema.index({ bankTransactionId: 1 });
ReconciliationSchema.index({ isValidated: 1, status: 1 });

export default mongoose.models.Reconciliation ||
  mongoose.model<IReconciliation>("Reconciliation", ReconciliationSchema);
