import mongoose, { Schema, Document } from "mongoose";

// Documentary checklist interface
interface IDocumentChecklist {
  conventionSignee: boolean;
  marcheSignee: boolean;
  facture: boolean;
  justificatifFinancement: boolean;
}

// Document files interface
interface IDocumentFiles {
  conventionSignee?: string;
  marcheSignee?: string;
  facture?: string;
  justificatifFinancement?: string;
}

export interface IConvention extends Document {
  reference: string;
  consultationId: mongoose.Types.ObjectId;
  fournisseurId: mongoose.Types.ObjectId;
  montantTotal: number;
  incoterms?: string;
  documentChecklist: IDocumentChecklist;
  documentFiles: IDocumentFiles;
  notes?: string;
  createdBy?: mongoose.Types.ObjectId;
}

const DocumentChecklistSchema = new Schema<IDocumentChecklist>(
  {
    conventionSignee: {
      type: Boolean,
      required: true,
      default: false,
    },
    marcheSignee: {
      type: Boolean,
      required: true,
      default: false,
    },
    facture: {
      type: Boolean,
      required: true,
      default: false,
    },
    justificatifFinancement: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  { _id: false },
);

const DocumentFilesSchema = new Schema<IDocumentFiles>(
  {
    conventionSignee: {
      type: String,
      required: false,
    },
    marcheSignee: {
      type: String,
      required: false,
    },
    facture: {
      type: String,
      required: false,
    },
    justificatifFinancement: {
      type: String,
      required: false,
    },
  },
  { _id: false },
);

const ConventionSchema = new Schema<IConvention>(
  {
    reference: {
      type: String,
      required: true,
      unique: true,
    },
    consultationId: {
      type: Schema.Types.ObjectId,
      ref: "Consultation",
      required: true,
    },
    fournisseurId: {
      type: Schema.Types.ObjectId,
      ref: "Fournisseur",
      required: true,
    },
    montantTotal: {
      type: Number,
      required: true,
    },
    incoterms: {
      type: String,
      required: true,
    },
    documentChecklist: {
      type: DocumentChecklistSchema,
      required: true,
      default: {
        conventionSignee: false,
        marcheSignee: false,
        facture: false,
        justificatifFinancement: false,
      },
    },
    documentFiles: {
      type: DocumentFilesSchema,
      required: false,
      default: {},
    },
    notes: {
      type: String,
      required: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Convention ||
  mongoose.model<IConvention>("Convention", ConventionSchema);
