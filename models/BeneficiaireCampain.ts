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
    beneficiaireId: {
      type: Schema.Types.ObjectId,
      ref: "Beneficiaire",
      required: true,
    },
    campaignId: {
      type: Schema.Types.ObjectId,
      ref: "Campaign",
      required: true,
    },
    productsAllocated: [
      {
        productId: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],
    telephone: {
      type: String,
    },
    dateAdded: {
      type: Date,
      required: true,
    },
    centreId: {
      type: Schema.Types.ObjectId,
      ref: "Centre",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.BeneficiaireCampaign ||
  mongoose.model<IBeneficiaireCampaign>("BeneficiaireCampaign", BeneficiaireCampaignSchema);