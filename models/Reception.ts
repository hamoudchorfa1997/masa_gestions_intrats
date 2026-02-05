import mongoose, { Schema, Document } from "mongoose";

interface ICreatedLot {
  productId: mongoose.Types.ObjectId;
  lotId: string;
  quantity: number;
}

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
  createdLots?: ICreatedLot[];
}

const CreatedLotSchema = new Schema<ICreatedLot>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    lotId: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
  },
  { _id: false },
);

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
      createdLots: {
        type: [CreatedLotSchema],
        default: [],
      },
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
