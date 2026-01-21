import { CONSULTATION_STATUS } from "@/constants/status";
import mongoose, { Schema, Document } from "mongoose";

interface IConsultationOffer {
  fournisseurName: string;
  techScore: number;
  finScore: number;
  hasDocs: boolean;
}

export interface IConsultation extends Document {
  besoinsId: mongoose.Types.ObjectId;
  launchDateAt: Date;
  submissionOpeningDateAt: Date;
  actualOpeningTimeAt: Date;
  invitedFournisseurs: mongoose.Types.ObjectId[];
  status: string;
  offers: IConsultationOffer[];
}

const ConsultationOfferSchema = new Schema<IConsultationOffer>(
  {
    fournisseurName: {
      type: String,
      required: true,
    },
    techScore: {
      type: Number,
      required: true,
    },
    finScore: {
      type: Number,
      required: true,
    },
    hasDocs: {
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
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Consultation ||
  mongoose.model<IConsultation>("Consultation", ConsultationSchema);
