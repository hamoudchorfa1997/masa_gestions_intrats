import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import BeneficiaireCampaign from "@/models/BeneficiaireCampain";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { method } = req;
  const { id } = req.query;

  await dbConnect();

  switch (method) {
    case "PUT":
      try {
        const { phoneNumber, dateAdded, products } = req.body;

        const updated = await BeneficiaireCampaign.findByIdAndUpdate(
          id,
          {
            telephone: phoneNumber,
            dateAdded,
            productsAllocated: products,
          },
          { new: true, runValidators: true }
        ).populate("beneficiaireId campaignId productsAllocated.productId");

        if (!updated) {
          return res.status(404).json({
            success: false,
            message: "Bénéficiaire de campagne non trouvé",
          });
        }

        return res.status(200).json({
          success: true,
          data: updated,
          message: "Bénéficiaire mis à jour avec succès",
        });
      } catch (error: any) {
        console.error("Error updating beneficiaire in campaign:", error);
        return res.status(500).json({
          success: false,
          message: error.message || "Erreur lors de la mise à jour",
        });
      }

    case "DELETE":
      try {
        const deleted = await BeneficiaireCampaign.findByIdAndDelete(id);
        
        if (!deleted) {
          return res.status(404).json({
            success: false,
            message: "Bénéficiaire de campagne non trouvé",
          });
        }
        
        return res.status(200).json({
          success: true,
          message: "Bénéficiaire retiré de la campagne avec succès",
        });
      } catch (error: any) {
        console.error("Error deleting beneficiaire from campaign:", error);
        return res.status(500).json({
          success: false,
          message: error.message || "Erreur lors de la suppression",
        });
      }

    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}
