import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Beneficiaire from "@/models/Beneficiaire";
import BeneficiaireCampaign from "@/models/BeneficiaireCampain";
import Campaign from "@/models/Campaign";
import Product from "@/models/Product";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { method } = req;
  const { id } = req.query;

  await dbConnect();

  switch (method) {
    case "GET":
      try {

        // Get campaign info
        const campaign = await Campaign.findById(id);
        if (!campaign) {
          return res.status(404).json({
            success: false,
            message: "Campagne non trouvée",
          });
        }

        // Get all beneficiaires linked to this campaign
        const beneficiaireCampaigns = await BeneficiaireCampaign.find({
          campaignId: id,
        })
          .populate("beneficiaireId")
          .populate("productsAllocated.productId")
          .populate("centreId")
          .lean();

          return res.status(200).json({
            sucess: true,
            campaign,
            beneficiaires: beneficiaireCampaigns,
          });

        // // Récupérer tous les bénéficiaires de cette campagne avec leurs informations complètes
        // const beneficiaireCampaigns = await BeneficiaireCampaign.find({
        //   campaignId: id,
        // })
        //   .populate({
        //     path: "beneficiaireId",
        //     model: "Beneficiaire",
        //   })
        //   .populate({
        //     path: "campaignId",
        //     model: "Campaign",
        //   })
        //   .populate({
        //     path: "productsAllocated.productId",
        //     model: "Product",
        //   })
        //   .populate({
        //     path: "centreId",
        //     model: "Entrepot",
        //   })
        //   .lean();

        // // Formater les données pour inclure toutes les informations
        // const beneficiairesWithCampaigns = beneficiaireCampaigns.map(
        //   (bc: any) => ({
        //     _id: bc._id,
        //     beneficiaire: bc.beneficiaireId
        //       ? {
        //           _id: bc.beneficiaireId._id,
        //           nni: bc.beneficiaireId.nni,
        //           nameFr: bc.beneficiaireId.nameFr,
        //           nameAr: bc.beneficiaireId.nameAr,
        //           fatherNameFr: bc.beneficiaireId.fatherNameFr,
        //           fatherNameAr: bc.beneficiaireId.fatherNameAr,
        //           gender: bc.beneficiaireId.gender,
        //           dateOfBirth: bc.beneficiaireId.dateOfBirth,
        //           placeOfBirthFr: bc.beneficiaireId.placeOfBirthFr,
        //           placeOfBirthAr: bc.beneficiaireId.placeOfBirthAr,
        //           nationalitiesFr: bc.beneficiaireId.nationalitiesFr,
        //           nationalitiesAr: bc.beneficiaireId.nationalitiesAr,
        //           personType: bc.beneficiaireId.personType,
        //           image: bc.beneficiaireId.image,
        //           phoneNumber: bc.beneficiaireId.phoneNumber,
        //           createdAt: bc.beneficiaireId.createdAt,
        //           updatedAt: bc.beneficiaireId.updatedAt,
        //         }
        //       : null,
        //     campagne: bc.campaignId
        //       ? {
        //           _id: bc.campaignId._id,
        //           name: bc.campaignId.name,
        //           startDate: bc.campaignId.startDate,
        //           endDate: bc.campaignId.endDate,
        //           status: bc.campaignId.status,
        //           description: bc.campaignId.description,
        //         }
        //       : null,
        //     produitsAlloues: bc.productsAllocated.map((pa: any) => ({
        //       produit: pa.productId
        //         ? {
        //             _id: pa.productId._id,
        //             name: pa.productId.name,
        //             unit: pa.productId.unit,
        //             category: pa.productId.category,
        //           }
        //         : null,
        //       quantite: pa.quantity,
        //     })),
        //     telephone: bc.telephone,
        //     dateAjout: bc.dateAdded,
        //     centre: bc.centreId || null,
        //   })
        // );

        // res.status(200).json({
        //   success: true,
        //   count: beneficiairesWithCampaigns.length,
        //   data: beneficiairesWithCampaigns,
        // });
      } catch (error: any) {
        console.error("Erreur lors de la récupération des bénéficiaires:", error);
        res.status(500).json({
          success: false,
          message: "Erreur lors de la récupération des bénéficiaires",
          error: error.message,
        });
      }
      break;

    default:
      res.status(405).json({
        success: false,
        message: "Méthode non autorisée",
      });
      break;
  }
}
