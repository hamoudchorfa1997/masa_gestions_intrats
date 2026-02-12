import mongoose, { Schema, Document } from "mongoose";

// Documentary checklist interface
interface IDocumentChecklist {
  conventionSignee: boolean;
  marcheSignee: boolean;
  facture: boolean;
  justificatifFinancement: boolean;
}

// Document files interface
interface IDocumentFile {
  type: string; // e.g., "conventionSignee", "marcheSignee", etc.
  url: string; // URL or path to the uploaded file
  title?: string; // Optional title or description of the document
}

export interface IConvention extends Document {
  reference: string;
  consultationId: mongoose.Types.ObjectId;
  fournisseurId: mongoose.Types.ObjectId;
  montantTotal: number;
  incoterms?: string;
  delais: IDelaisConvention;

  documentChecklist: IDocumentChecklist;
  documentFiles: IDocumentFile[];
  notes?: string;
  createdBy?: mongoose.Types.ObjectId;
}
interface IDelaisConvention {
  joursAvantChargement: number;
  joursAvantReception: number;
}

const DelaisConventionSchema = new Schema<IDelaisConvention>(
  {
    joursAvantChargement: {
      type: Number,
      required: true,
      min: 0,
    },
    joursAvantReception: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false },
);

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

const DocumentFileSchema = new Schema<IDocumentFile>(
  {
    type: { type: String, required: true },
    url: { type: String, required: true },
    title: { type: String },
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
    delais: {
      type: DelaisConventionSchema,
      required: true,
    },

    documentFiles: [DocumentFileSchema],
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
