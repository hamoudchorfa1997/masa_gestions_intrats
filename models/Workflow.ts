import mongoose, { Document, Schema, model } from "mongoose";
import { WORKFLOW_STATUS } from "../constants/status";

export interface IWorkflow extends Document {
    status: keyof typeof WORKFLOW_STATUS;
    workflowHistory: [
        {
            status: keyof typeof WORKFLOW_STATUS;
            changedAt: Date;
            changedBy?: mongoose.Types.ObjectId;
            entityId?: mongoose.Types.ObjectId;
            entityType: string;
        }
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
        entityId: { type: Schema.Types.ObjectId, required: false },
        entityType: { type: String, required: true },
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
        workflowHistory: {
            type: [WorkflowHistorySchema],
            default: [],
        },
    },
    { timestamps: true },
);

export default mongoose.models.Workflow || mongoose.model<IWorkflow>("Workflow", WorkflowSchema);