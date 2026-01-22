import dbConnect from "@/lib/db";
import { Campaign } from "@/models";
import BeneficiaireCampain from "@/models/BeneficiaireCampain";
import { NextApiRequest, NextApiResponse } from "next";



export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {

    if (req.method === "GET") {
        return handleGet(req, res);
    } else {
      res.status(405).json({ message: "Method not allowed" });
    }
    


    
}

async function handleGet(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    await dbConnect();

    // get campaign with status "OPEN"
    const currentCampaign = await Campaign.findOne({ status: "OPEN" });

    if (!currentCampaign) {
      return res.status(404).json({
        success: false,
        message: "Aucune campagne en cours",
      });
    }

    // Get all beneficiaires linked to this campaign
    const beneficiaires = await BeneficiaireCampain.find({
      campaignId: currentCampaign?._id,
    })      .populate("beneficiaireId")
      .populate("productsAllocated.productId")
      .populate("centreId")
      .lean();

    return res.status(200).json({
      success: true,
      campaign: currentCampaign,
      beneficiaires,
    });

    } catch (error) {
    console.error("Error fetching beneficiaires for current campaign:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}
