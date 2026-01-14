import mongoose, { Schema, Document } from "mongoose";

export interface ILetterOfCredit extends Document {
  contractId: mongoose.Types.ObjectId;
  bankName: string;
  openedAt: Date;
  confirmedAt: Date;
  loadingDeadlineAt: Date;
  declaredQuantity: number;
  isValidatedByCdd: boolean;
  validatedAt: Date;
}

const LetterOfCreditSchema = new Schema<ILetterOfCredit>(
  {
    contractId: {
      type: Schema.Types.ObjectId,
      ref: "Contract",
      required: true,
    },
    bankName: {
      type: String,
      required: true,
    },
    openedAt: {
      type: Date,
      required: true,
    },
    confirmedAt: {
      type: Date,
      required: true,
    },
    loadingDeadlineAt: {
      type: Date,
      required: true,
    },
    declaredQuantity: {
      type: Number,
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
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.LetterOfCredit ||
  mongoose.model<ILetterOfCredit>("LetterOfCredit", LetterOfCreditSchema);
