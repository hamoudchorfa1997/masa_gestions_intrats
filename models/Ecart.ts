import mongoose, { Schema, Document } from "mongoose";

export type EcartType = "BL_PV" | "PHYSICAL_SYSTEM" | "SALES_BANKING";
export type EcartStatus =
  | "PENDING"
  | "JUSTIFIED"
  | "VALIDATED"
  | "RESOLVED"
  | "REJECTED";

interface IJustification {
  submittedBy: mongoose.Types.ObjectId;
  submittedAt: Date;
  reason: string;
  supportingDocuments: string[];
  notes?: string;
}

interface IStockAdjustment {
  type: "DAMAGE" | "RETURN" | "LOSS" | "ADJUSTMENT";
  quantity: number;
  affectedLots?: [
    {
      lotId: string;
      quantity: number;
    },
  ];
  adjustedAt: Date;
  adjustedBy: mongoose.Types.ObjectId;
  notes?: string;
  stockOperationIds?: mongoose.Types.ObjectId[];
}

export interface IEcart extends Document {
  // Type and identification
  type: EcartType; // Type of discrepancy
  status: EcartStatus; // Status of the ecart

  // Reference information
  referenceDocumentType:
    | "LETTER_OF_CREDIT"
    | "RECEPTION"
    | "SALE"
    | "STOCK_INVENTORY"
    | "BANK_TRANSACTION";
  referenceDocumentId: mongoose.Types.ObjectId;

  // For stock discrepancies
  productId?: mongoose.Types.ObjectId;
  entrepotId?: mongoose.Types.ObjectId;

  // Values
  expectedValue: number;
  actualValue: number;
  discrepancyValue: number; // Calculated field: Math.abs(expectedValue - actualValue)
  discrepancyPercentage?: number; // Percentage difference

  // Description and details
  description: string;
  details?: string; // Additional details about the discrepancy

  // Justification process
  justifications?: IJustification[];

  // Stock adjustment (if applicable)
  stockAdjustment?: IStockAdjustment;

  // Validation
  status_history?: Array<{
    status: EcartStatus;
    changedBy: mongoose.Types.ObjectId;
    changedAt: Date;
    reason?: string;
  }>;

  validatedBy?: mongoose.Types.ObjectId;
  validatedAt?: Date;

  rejectionReason?: string;
  rejectedBy?: mongoose.Types.ObjectId;
  rejectedAt?: Date;

  resolvedAt?: Date;

  // Creator information
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt?: Date;
}

const JustificationSchema = new Schema<IJustification>(
  {
    submittedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    submittedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    reason: {
      type: String,
      required: true,
    },
    supportingDocuments: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
    },
  },
  { _id: false },
);

const AffectedLotSchema = new Schema(
  {
    lotId: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false },
);

const StockAdjustmentSchema = new Schema<IStockAdjustment>(
  {
    type: {
      type: String,
      enum: ["DAMAGE", "RETURN", "LOSS", "ADJUSTMENT"],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    affectedLots: {
      type: [AffectedLotSchema],
    },
    adjustedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    adjustedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    notes: {
      type: String,
    },
    stockOperationIds: {
      type: [Schema.Types.ObjectId],
      ref: "StockOperation",
    },
  },
  { _id: false },
);

const StatusHistorySchema = new Schema(
  {
    status: {
      type: String,
      enum: ["PENDING", "JUSTIFIED", "VALIDATED", "RESOLVED", "REJECTED"],
      required: true,
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    changedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    reason: {
      type: String,
    },
  },
  { _id: false },
);

const EcartSchema = new Schema<IEcart>(
  {
    type: {
      type: String,
      enum: ["BL_PV", "PHYSICAL_SYSTEM", "SALES_BANKING"],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "JUSTIFIED", "VALIDATED", "RESOLVED", "REJECTED"],
      required: true,
      default: "PENDING",
      index: true,
    },
    referenceDocumentType: {
      type: String,
      enum: [
        "LETTER_OF_CREDIT",
        "RECEPTION",
        "SALE",
        "STOCK_INVENTORY",
        "BANK_TRANSACTION",
      ],
      required: true,
      index: true,
    },
    referenceDocumentId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
    },
    entrepotId: {
      type: Schema.Types.ObjectId,
      ref: "Entrepot",
    },
    expectedValue: {
      type: Number,
      required: true,
    },
    actualValue: {
      type: Number,
      required: true,
    },
    discrepancyValue: {
      type: Number,
      required: true,
    },
    discrepancyPercentage: {
      type: Number,
    },
    description: {
      type: String,
      required: true,
    },
    details: {
      type: String,
    },
    justifications: {
      type: [JustificationSchema],
      default: [],
    },
    stockAdjustment: {
      type: StockAdjustmentSchema,
    },
    status_history: {
      type: [StatusHistorySchema],
      default: [],
    },
    validatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    validatedAt: {
      type: Date,
    },
    rejectionReason: {
      type: String,
    },
    rejectedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    rejectedAt: {
      type: Date,
    },
    resolvedAt: {
      type: Date,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Compound index for efficient queries
EcartSchema.index({ type: 1, status: 1, createdAt: -1 });
EcartSchema.index({ referenceDocumentType: 1, referenceDocumentId: 1 });
EcartSchema.index({
  type: 1,
  status: 1,
  entrepotId: 1,
  createdAt: -1,
});

// Pre-save middleware to update status history
EcartSchema.pre("save", function (next: any) {
  if (!this.isModified("status")) {
    next();
    return;
  }

  if (!this.status_history) {
    this.status_history = [];
  }

  // Add current status to history - will be populated by API
  next();
});

export default mongoose.models.Ecart ||
  mongoose.model<IEcart>("Ecart", EcartSchema);
