import { CONSULTATION_STATUS } from "@/constants/status";
import mongoose, { Schema, Document } from "mongoose";

interface IConsultationOffer {
  fournisseurId: mongoose.Types.ObjectId;
  documents: string[];
  isSelected: boolean;
}

export interface IConsultation extends Document {
  besoinsId: mongoose.Types.ObjectId;
  launchDateAt: Date;
  submissionOpeningDateAt: Date;
  actualOpeningTimeAt: Date;
  invitedFournisseurs: mongoose.Types.ObjectId[];
  status: string;
  offers: IConsultationOffer[];
  selectedFournisseurId?: mongoose.Types.ObjectId;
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
    status: {
      type: String,
      enum: Object.values(CONSULTATION_STATUS),
      default: CONSULTATION_STATUS.OPEN,
      required: true,
    },

    offers: {
      type: [ConsultationOfferSchema],
      required: true,
      default: [],
    },
    selectedFournisseurId: {
      type: Schema.Types.ObjectId,
      ref: "Fournisseur",
      required: false,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Consultation ||
  mongoose.model<IConsultation>("Consultation", ConsultationSchema);
