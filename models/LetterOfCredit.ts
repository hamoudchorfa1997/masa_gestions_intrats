import mongoose, { Schema, Document } from "mongoose";

export interface ILetterOfCredit extends Document {
  consultationId: mongoose.Types.ObjectId;
  bankName?: string;
  currency?: string; // Currency of the letter of credit (e.g., 'USD', 'EUR', 'MRU')
  exchangeRateToMRU?: number; // Exchange rate to convert the letter of credit amount to MRU, if currency is not MRU
  openedAt: Date;
  confirmedAt: Date;
  isValidatedByCdd: boolean;
  // add new boolean field to show if the letter of credit has been received
  isReceived?: boolean;
  chargedQuantity: [
    {
      productId: mongoose.Types.ObjectId;
      quantity: number;
      unitPrice?: number; // Store unit price at the time of letter creation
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
    currency: {
      type: String,
      required: false,
      default: "MRU",
    },
    exchangeRateToMRU: {
      type: Number,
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
        unitPrice: {
          type: Number,
          required: false,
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
