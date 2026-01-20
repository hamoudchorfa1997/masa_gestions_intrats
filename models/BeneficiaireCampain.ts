import mongoose, { Schema, Document } from "mongoose";

export interface IBeneficiaireCampaign extends Document {
  beneficiaireId: mongoose.Types.ObjectId;
  campaignId: mongoose.Types.ObjectId;
  productsAllocated: {
    productId: mongoose.Types.ObjectId;
    quantity: number;
  }[];
  telephone?: string;
  dateAdded: Date;
  centreId?: mongoose.Types.ObjectId;
}


const BeneficiaireCampaignSchema = new Schema<IBeneficiaireCampaign>(
  {
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.BeneficiaireCampaign ||
  mongoose.model<IBeneficiaireCampaign>("BeneficiaireCampaign", BeneficiaireCampaignSchema);