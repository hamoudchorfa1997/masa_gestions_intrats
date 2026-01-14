import mongoose, { Schema, Document } from "mongoose";

interface ICampaignSetting {
  productId: mongoose.Types.ObjectId;
  unitPrice: number;
  subsidyRate: number;
  dosePerHa: number;
}

export interface ICampaign extends Document {
  name: string;
  startDateAt: Date;
  endDateAt: Date;
  status: "OPEN" | "CLOSED";
  settings: ICampaignSetting[];
}

const CampaignSettingSchema = new Schema<ICampaignSetting>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    unitPrice: {
      type: Number,
      required: true,
    },
    subsidyRate: {
      type: Number,
      required: true,
    },
    dosePerHa: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const CampaignSchema = new Schema<ICampaign>(
  {
    name: {
      type: String,
      required: true,
    },
    startDateAt: {
      type: Date,
      required: true,
    },
    endDateAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["OPEN", "CLOSED"],
      default: "OPEN",
    },
    settings: {
      type: [CampaignSettingSchema],
      required: true,
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Campaign ||
  mongoose.model<ICampaign>("Campaign", CampaignSchema);
