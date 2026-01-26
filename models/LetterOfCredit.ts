import mongoose, { Schema, Document } from "mongoose";

export interface ILetterOfCredit extends Document {
  consultationId: mongoose.Types.ObjectId;
  bankName?: string;
  openedAt: Date;
  confirmedAt: Date;
  isValidatedByCdd: boolean;
  // add new boolean field to show if the letter of credit has been received
  isReceived?: boolean;
  chargedQuantity: [
    {
      productId: mongoose.Types.ObjectId;
      quantity: number;
    },
  ];
  validatedAt: Date;
  documents?: string[];
}

const LetterOfCreditSchema = new Schema<ILetterOfCredit>(
  {
    consultationId: {
      type: Schema.Types.ObjectId,
      ref: "Consultation",
      required: true,
    },
    bankName: {
      type: String,
      required: false,
    },
    openedAt: {
      type: Date,
      required: true,
    },
    confirmedAt: {
      type: Date,
      required: true,
    },
    isValidatedByCdd: {
      type: Boolean,
      required: true,
      default: false,
    },
    validatedAt: {
      type: Date,
      required: true,
    },
    isReceived: {
      type: Boolean,
      required: false,
      default: false,
    },
    chargedQuantity: [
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
      },
    ],
    documents: {
      type: [String],
      required: false,
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.LetterOfCredit ||
  mongoose.model<ILetterOfCredit>("LetterOfCredit", LetterOfCreditSchema);
