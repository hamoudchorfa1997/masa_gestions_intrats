import mongoose, { Schema, Document } from "mongoose";

// export interface ISale extends Document {
//   autorisationAchatId: mongoose.Types.ObjectId;
//   entrepotId: mongoose.Types.ObjectId;
//   soldProducts: ISoldProduct;
//   totalAmount: number;
//   status: string;
//   soldAt: Date;
//   payments: IPayment[];
// }

// const SaleSchema = new Schema<ISale>(
//   {
//     autorisationAchatId: {
//       type: Schema.Types.ObjectId,
//       ref: "AutorisationAchat",
//       required: true,
//     },
//     entrepotId: {
//       type: Schema.Types.ObjectId,
//       ref: "Entrepot",
//       required: true,
//     },
//     soldProducts: {
//       type: SoldProductSchema,
//       required: true,
//     },
//     totalAmount: {
//       type: Number,
//       required: true,
//     },
//     status: {
//       type: String,
//       required: true,
//     },
//     soldAt: {
//       type: Date,
//       required: true,
//     },
//     payments: {
//       type: [PaymentSchema],
//       required: true,
//       default: [],
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// export default mongoose.models.Sale ||
//   mongoose.model<ISale>("Sale", SaleSchema);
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
  },
  { _id: false },
);
interface ISoldProduct {
  productId: mongoose.Types.ObjectId;
  quantity: number;
  unitPrice: number;
  subsidyRate: number;
}

interface IPayment {
  paidAmount: number;
  paymentMode: string;
  paidAt: Date;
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

const SaleSchema = new Schema<ISale>(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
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
  { timestamps: true },
);

export default mongoose.models.Sale ||
  mongoose.model<ISale>("Sale", SaleSchema);
