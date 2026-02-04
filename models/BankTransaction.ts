import mongoose, { Schema, Document } from "mongoose";

export interface IBankTransaction extends Document {
  reference: string;
  amount: number;
  paidAt: Date;
  source: "CASH_DEPOSIT" | "BANK_TRANSFER" | "CHECK_CLEARING";
  invoiceNumber?: string;
  centreId?: mongoose.Types.ObjectId;
  rawLabel?: string;
  paymentProof?: string;
  importedAt: Date;
}
const BankTransactionSchema = new Schema<IBankTransaction>(
  {
    reference: {
      type: String,
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paidAt: {
      type: Date,
      required: true,
    },
    source: {
      type: String,
      enum: ["CASH_DEPOSIT", "BANK_TRANSFER", "CHECK_CLEARING"],
      required: true,
    },
    invoiceNumber: {
      type: String,
      required: false,
      index: true,
    },
    centreId: {
      type: Schema.Types.ObjectId,
      ref: "Centre",
      required: false,
    },
    rawLabel: {
      type: String,
      required: false,
    },
    paymentProof: {
      type: String,
      required: false,
    },
    importedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// Protection contre les doublons bancaires
BankTransactionSchema.index(
  { reference: 1, amount: 1, paidAt: 1 },
  { unique: true },
);

export default mongoose.models.BankTransaction ||
  mongoose.model<IBankTransaction>("BankTransaction", BankTransactionSchema);
