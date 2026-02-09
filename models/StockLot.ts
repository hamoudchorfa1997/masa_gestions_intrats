import mongoose, { Schema, Document } from "mongoose";

interface ISourceDetails {
  fromEntrepotId?: mongoose.Types.ObjectId;
  letterOfCreditId?: mongoose.Types.ObjectId;
  receptionDate?: Date;
  fromLotIds?: string[]; // Parent lot IDs for tracking lineage
}

interface IAllocatedLot {
  lotId: string;
  quantityFromLot: number;
}

export interface IStockLot extends Document {
  lotId: string;
  entrepotId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  quantity: number;
  sourceType: "RECEPTION" | "TRANSFER" | "RETURN" | "MIGRATION";
  sourceId: mongoose.Types.ObjectId;
  sourceDetails?: ISourceDetails;
  enteredAt: Date;
  qualityStatus?: string;
  expirationDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SourceDetailsSchema = new Schema<ISourceDetails>(
  {
    fromEntrepotId: {
      type: Schema.Types.ObjectId,
      ref: "Entrepot",
    },
    letterOfCreditId: {
      type: Schema.Types.ObjectId,
      ref: "LetterOfCredit",
    },
    receptionDate: {
      type: Date,
    },
    fromLotIds: {
      type: [String],
      default: [],
    },
  },
  { _id: false },
);

const StockLotSchema = new Schema<IStockLot>(
  {
    lotId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    entrepotId: {
      type: Schema.Types.ObjectId,
      ref: "Entrepot",
      required: true,
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    sourceType: {
      type: String,
      enum: ["RECEPTION", "TRANSFER", "RETURN", "MIGRATION"],
      required: true,
    },
    sourceId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    sourceDetails: {
      type: SourceDetailsSchema,
    },
    enteredAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    qualityStatus: {
      type: String,
    },
    expirationDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for efficient queries
StockLotSchema.index({ entrepotId: 1, productId: 1 });
StockLotSchema.index({ sourceType: 1, sourceId: 1 });
StockLotSchema.index({ quantity: 1 });
StockLotSchema.index({ expirationDate: 1 });

export type { IAllocatedLot };

export default mongoose.models.StockLot ||
  mongoose.model<IStockLot>("StockLot", StockLotSchema);
