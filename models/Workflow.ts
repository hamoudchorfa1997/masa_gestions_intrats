import mongoose, { Document, Schema, model } from "mongoose";
import { WORKFLOW_STATUS } from "../constants/status";

export interface IWorkflow extends Document {
  status: keyof typeof WORKFLOW_STATUS;
  currentEntityId: mongoose.Types.ObjectId;
  currentEntityType:
    | "BESOIN"
    | "CONSULTATION"
    | "CONVENTION"
    | "LETTER_OF_CREDIT"
    | "RECEPTION";
  workflowHistory: [
    {
      status: keyof typeof WORKFLOW_STATUS;
      changedAt: Date;
      changedBy?: mongoose.Types.ObjectId;
      entityId: mongoose.Types.ObjectId;
      entityType:
        | "BESOIN"
        | "CONSULTATION"
        | "CONVENTION"
        | "LETTER_OF_CREDIT"
        | "RECEPTION";
    },
  ];
}

const WorkflowHistorySchema = new Schema(
  {
    status: {
      type: String,
      enum: Object.values(WORKFLOW_STATUS),
      required: true,
    },
    changedAt: { type: Date, required: true, default: Date.now },
    changedBy: { type: Schema.Types.ObjectId, ref: "User" },
    entityId: { type: Schema.Types.ObjectId, required: true },
    entityType: {
      type: String,
      enum: [
        "BESOIN",
        "CONSULTATION",
        "CONVENTION",
        "LETTER_OF_CREDIT",
        "RECEPTION",
      ],
      required: true,
    },
  },
  { _id: false },
);

const WorkflowSchema = new Schema<IWorkflow>(
  {
    status: {
      type: String,
      enum: Object.values(WORKFLOW_STATUS),
      required: true,
    },
    currentEntityId: { type: Schema.Types.ObjectId, required: true },
    currentEntityType: {
      type: String,
      enum: [
        "BESOIN",
        "CONSULTATION",
        "CONVENTION",
        "LETTER_OF_CREDIT",
        "RECEPTION",
      ],
      required: true,
    },
    workflowHistory: {
      type: [WorkflowHistorySchema],
      default: [],
    },
  },
  { timestamps: true },
);

export default mongoose.models.Workflow ||
  mongoose.model<IWorkflow>("Workflow", WorkflowSchema);
