import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Beneficiaire from "@/models/Beneficiaire";
import BeneficiaireCampaign from "@/models/BeneficiaireCampain";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const { method } = req;
  const { id } = req.query;

  await dbConnect();

  switch (method) {
    case "GET":
      try {
        const beneficiaireCampaign = await BeneficiaireCampaign.findById(id)
          .populate("beneficiaireId")
          .populate("campaignId")
          .populate("productsAllocated.productId")
          .lean();

        if (!beneficiaireCampaign) {
          return res.status(404).json({
            success: false,
            message: "Bénéficiaire non trouvé",
          });
        }

        return res.status(200).json({
          success: true,
          data: beneficiaireCampaign,
        });
      } catch (error) {
        console.error("Error fetching beneficiaire campaign:", error);
        return res.status(500).json({
          success: false,
          message: "Erreur lors de la récupération du bénéficiaire",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }

    case "PUT":
      try {
        const { nni, phoneNumber, dateAdded, products } = req.body;

        // Find the beneficiaire campaign record
        const beneficiaireCampaign = await BeneficiaireCampaign.findById(id);
        if (!beneficiaireCampaign) {
          return res.status(404).json({
            success: false,
            message: "Bénéficiaire non trouvé dans cette campagne",
          });
        }

        // If NNI is provided, update or create the beneficiaire
        if (nni) {
          let beneficiaire = await Beneficiaire.findOne({ nni });

          if (beneficiaire) {
            // Update existing beneficiaire
            if (phoneNumber) beneficiaire.phoneNumber = phoneNumber;
            await beneficiaire.save();
          } else {
            // Create new beneficiaire if doesn't exist
            beneficiaire = await Beneficiaire.create({
              nni,
              phoneNumber,
              nameFr: `Beneficiaire ${nni}`,
            });
          }

          beneficiaireCampaign.beneficiaireId = beneficiaire._id;
        }

        // Update phone number if provided
        if (phoneNumber) {
          beneficiaireCampaign.telephone = phoneNumber;
        }

        // Update date added if provided
        if (dateAdded) {
          beneficiaireCampaign.dateAdded = new Date(dateAdded);
        }

        // Update products allocated if provided
        if (products && Array.isArray(products)) {
          beneficiaireCampaign.productsAllocated = products.map((p: any) => ({
            productId: p.productId,
            quantity: p.quantity,
          }));
        }

        await beneficiaireCampaign.save();

        // Populate and return updated record
        const updatedRecord = await BeneficiaireCampaign.findById(id)
          .populate("beneficiaireId")
          .populate("campaignId")
          .populate("productsAllocated.productId")
          .lean();

        return res.status(200).json({
          success: true,
          data: updatedRecord,
        });
      } catch (error) {
        console.error("Error updating beneficiaire campaign:", error);
        return res.status(500).json({
          success: false,
          message: "Erreur lors de la mise à jour du bénéficiaire",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }

    case "DELETE":
      try {
        const beneficiaireCampaign = await BeneficiaireCampaign.findById(id);
        if (!beneficiaireCampaign) {
          return res.status(404).json({
            success: false,
            message: "Bénéficiaire non trouvé dans cette campagne",
          });
        }

        await BeneficiaireCampaign.findByIdAndDelete(id);

        return res.status(200).json({
          success: true,
          message: "Bénéficiaire retiré de la campagne avec succès",
        });
      } catch (error) {
        console.error("Error deleting beneficiaire campaign:", error);
        return res.status(500).json({
          success: false,
          message: "Erreur lors de la suppression du bénéficiaire",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }

    default:
      return res.status(405).json({
        success: false,
        message: "Method not allowed",
      });
  }
}
