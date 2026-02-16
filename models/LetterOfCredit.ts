import mongoose, { Schema, Document } from "mongoose";

export interface ILetterOfCredit extends Document {
  conventionId: mongoose.Types.ObjectId;

  lcReference: string;
  banqueEmetrice: string;

  amount: number;
  tolerancePercent?: number;

  deadlines: {
    loadingDeadline: Date;
    deliveryDeadline: Date;
    blPresentationDeadline: Date;
  };
  workflowId?: mongoose.Types.ObjectId;
  validatedAt?: Date;

  chargedQuantity: {
    productId: mongoose.Types.ObjectId;
    quantity: number;
  }[];

  documents?: string[];
}

const LetterOfCreditSchema = new Schema<ILetterOfCredit>(
  {
    conventionId: {
      type: Schema.Types.ObjectId,
      ref: "Convention",
      required: true,
    },
    lcReference: { type: String, required: true, unique: true },
    banqueEmetrice: { type: String, required: true },

    amount: { type: Number, required: true },
    tolerancePercent: { type: Number, required: false, default: 5 },

    deadlines: {
      loadingDeadline: { type: Date, required: true },
      deliveryDeadline: { type: Date, required: true },
      blPresentationDeadline: { type: Date, required: true },
    },

    workflowId: {
      type: Schema.Types.ObjectId,
      ref: "Workflow",
      required: false,
    },

    validatedAt: { type: Date, required: false },

    chargedQuantity: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: { type: Number, required: true },
      },
    ],

    documents: { type: [String], default: [] },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.LetterOfCredit ||
  mongoose.model<ILetterOfCredit>("LetterOfCredit", LetterOfCreditSchema);
