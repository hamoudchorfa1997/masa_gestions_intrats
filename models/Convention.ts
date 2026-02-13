import mongoose, { Schema, Document } from "mongoose";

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
  documentFiles: IDocumentFile[];
  notes?: string;
  createdBy?: mongoose.Types.ObjectId;
  workflowId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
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
    workflowId: {
      type: Schema.Types.ObjectId,
      ref: "Workflow",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.models.Convention ||
  mongoose.model<IConvention>("Convention", ConventionSchema);
