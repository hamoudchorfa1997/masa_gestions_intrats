import mongoose, { Schema, Document } from "mongoose";

interface IReceivedProduct {
  productId: mongoose.Types.ObjectId;
  quantity: number;
  qualityStatus: string;
}

export interface IReception extends Document {
  letterOfCreditId: mongoose.Types.ObjectId;
  entrepotId?: mongoose.Types.ObjectId;
  receivedProducts: IReceivedProduct[];
  receivedAt: Date;
  hasDamages: boolean;
  documents: string[];
}

const ReceivedProductSchema = new Schema<IReceivedProduct>(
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
    qualityStatus: {
      type: String,
      //   required: true,
    },
  },
  { _id: false },
);

const ReceptionSchema = new Schema<IReception>(
  {
    letterOfCreditId: {
      type: Schema.Types.ObjectId,
      ref: "LetterOfCredit",
      //   required: true,
    },
    entrepotId: {
      type: Schema.Types.ObjectId,
      ref: "Entrepot",
    },
    receivedProducts: {
      type: [ReceivedProductSchema],
      //   required: true,
    },
    receivedAt: {
      type: Date,
      //   required: true,
    },
    hasDamages: {
      type: Boolean,
      //   required: true,
      default: false,
    },
    documents: {
      type: [String],
      //   required: true,
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Reception ||
  mongoose.model<IReception>("Reception", ReceptionSchema);
