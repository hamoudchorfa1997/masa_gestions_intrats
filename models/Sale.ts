import mongoose, { Schema, Document } from "mongoose";
import { IAllocatedLot } from "./StockLot";

interface ISoldProduct {
  productId: mongoose.Types.ObjectId;
  quantity: number;
  unitPrice: number;
  subsidyRate: number;
  allocatedFromLots: IAllocatedLot[];
}

interface IPayment {
  paidAmount: number;
  paymentMode: string;
  paidAt: Date;
  paymentProof?: string;
}

export interface ISale extends Document {
  invoiceNumber: string;
  autorisationAchatId: mongoose.Types.ObjectId;
  entrepotId: mongoose.Types.ObjectId;
  soldProducts: ISoldProduct[];
  totalAmount: number;
  status: "UNPAID" | "PARTIAL" | "PAID";
  soldAt: Date;
  payments: IPayment[];
}

const AllocatedLotSchema = new Schema<IAllocatedLot>(
  {
    lotId: {
      type: String,
      required: true,
    },
    quantityFromLot: {
      type: Number,
      required: true,
    },
  },
  { _id: false },
);

const SoldProductSchema = new Schema<ISoldProduct>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    unitPrice: {
      type: Number,
      required: true,
    },
    subsidyRate: {
      type: Number,
      required: true,
    },
    allocatedFromLots: {
      type: [AllocatedLotSchema],
      default: [],
    },
  },
  { _id: false },
);

const PaymentSchema = new Schema<IPayment>(
  {
    paidAmount: {
      type: Number,
      required: true,
    },
    paymentMode: {
      type: String,
      required: true,
    },
    paidAt: {
      type: Date,
      required: true,
    },
    paymentProof: {
      type: String,
      required: false,
    },
  },
  { _id: false },
);
/* Duplicate interfaces removed to avoid type conflicts */

const SaleSchema = new Schema<ISale>(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
    },
    autorisationAchatId: {
      type: Schema.Types.ObjectId,
      ref: "AutorisationAchat",
      required: true,
    },
    entrepotId: {
      type: Schema.Types.ObjectId,
      ref: "Entrepot",
      required: true,
    },
    soldProducts: {
      type: [SoldProductSchema],
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["UNPAID", "PARTIAL", "PAID"],
      required: true,
    },
    soldAt: {
      type: Date,
      required: true,
    },
    payments: {
      type: [PaymentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Sale ||
  mongoose.model<ISale>("Sale", SaleSchema);
