import mongoose, { Schema, Document } from "mongoose";

interface IConsultationOffer {
  fournisseurId: mongoose.Types.ObjectId;
  documents: string[];
  isSelected: boolean;
}

interface IProductOffer {
  productId: mongoose.Types.ObjectId;
  fournisseurId: mongoose.Types.ObjectId;
  price?: number;
  documents: string[];
  isSelected: boolean;
}

interface IProductAttribution {
  productId: mongoose.Types.ObjectId;
  fournisseurId: mongoose.Types.ObjectId;
  quantity: number;
  unitPrice: number;
}

export interface IConsultation extends Document {
  besoinsId: mongoose.Types.ObjectId;
  launchDateAt: Date;
  submissionOpeningDateAt: Date;
  actualOpeningTimeAt: Date;
  invitedFournisseurs: mongoose.Types.ObjectId[];
  workflowId?: mongoose.Types.ObjectId;
  offers: IConsultationOffer[]; // Deprecated, kept for backward compatibility
  productOffers: IProductOffer[];
  selectedFournisseurId?: mongoose.Types.ObjectId; // Deprecated, kept for backward compatibility
  productAttributions: IProductAttribution[];
}

const ConsultationOfferSchema = new Schema<IConsultationOffer>(
  {
    fournisseurId: {
      type: Schema.Types.ObjectId,
      ref: "Fournisseur",
      required: true,
    },
    documents: {
      type: [String],
      required: true,
      default: [],
    },
    isSelected: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  { _id: false },
);

const ProductOfferSchema = new Schema<IProductOffer>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    fournisseurId: {
      type: Schema.Types.ObjectId,
      ref: "Fournisseur",
      required: true,
    },
    price: {
      type: Number,
      required: false,
    },
    documents: {
      type: [String],
      required: false,
      default: [],
    },
    isSelected: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  { _id: false },
);

const ProductAttributionSchema = new Schema<IProductAttribution>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    fournisseurId: {
      type: Schema.Types.ObjectId,
      ref: "Fournisseur",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false },
);

const ConsultationSchema = new Schema<IConsultation>(
  {
    besoinsId: {
      type: Schema.Types.ObjectId,
      ref: "Besoin",
      required: true,
    },
    launchDateAt: {
      type: Date,
      required: true,
    },
    submissionOpeningDateAt: {
      type: Date,
      required: true,
    },
    actualOpeningTimeAt: {
      type: Date,
      required: true,
    },
    invitedFournisseurs: {
      type: [Schema.Types.ObjectId],
      ref: "Fournisseur",
      required: false,
      default: [],
    },
    workflowId: {
      type: Schema.Types.ObjectId,
      ref: "Workflow",
      required: false,
    },
    offers: {
      type: [ConsultationOfferSchema],
      required: false,
      default: [],
    },
    productOffers: {
      type: [ProductOfferSchema],
      required: false,
      default: [],
    },
    selectedFournisseurId: {
      type: Schema.Types.ObjectId,
      ref: "Fournisseur",
      required: false,
    },
    productAttributions: {
      type: [ProductAttributionSchema],
      required: false,
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Consultation ||
  mongoose.model<IConsultation>("Consultation", ConsultationSchema);
