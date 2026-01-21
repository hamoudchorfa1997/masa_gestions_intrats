import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Beneficiaire from "@/models/Beneficiaire";
import { PaginatedResponse } from "@/types/api";
import { IBeneficiaire } from "@/models";
import axios from "axios";
import BeneficiaireCampain from "@/models/BeneficiaireCampain";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  await dbConnect();

  switch (req.method) {
    case "GET":
      return handleGet(req, res);
    case "POST":
      return handlePost(req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(
  req: NextApiRequest,
  res: NextApiResponse<PaginatedResponse<IBeneficiaire>>
) {
  try {
    const { page = 1, limit = 10, search = "" } = req.query;

    // Build search query
    const query = search
      ? {
          $or: [
            { nni: new RegExp(search as string, "i") },
            { nameFr: new RegExp(search as string, "i") },
            { nameAr: new RegExp(search as string, "i") },
            { phoneNumber: new RegExp(search as string, "i") },
          ],
        }
      : {};

    const total = await Beneficiaire.countDocuments(query);
    const data = await Beneficiaire.find(query)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });

    return res.status(200).json({
      data,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching beneficiaires:", error);
    return res.status(500).json({
      message: "Internal server error",
      data: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    } as any);
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {

    const { nni, phoneNumber, dateAdded, products, campaignId } = req.body;

    // Validation des données requises
    if (!nni || !campaignId) {
      return res.status(400).json({
        message: "Le NNI et la campagne sont obligatoires",
      });
    }

    let beneficiaire = await Beneficiaire.findOne({ nni: nni });
    if (!beneficiaire) {
      try {
        const response = await axios.post(
          process.env.ANRPTS_PERSON_API!,
          {
            nni: nni,
          },
          {
            headers: {
              "Content-Type": "application/json",
              "entity-api-key": process.env.ANRPTS_PERSON_API_KEY || "",
            },
          },
        );
        
        // Vérifier si la réponse contient les données de la personne
        if (!response.data || !response.data.personne) {
          return res.status(400).json({
            message: "Aucune personne trouvée avec ce NNI",
          });
        }
        
        const personData = response.data.personne;
        const beneficiaireData = {
          nni: personData.nni,
          nameFr: personData.prenomFr,
          nameAr: personData.prenomAr,
          fatherNameFr: personData.perePrenomFr,
          fatherNameAr: personData.perePrenomAr,
          gender: personData.sexeCode,
          dateOfBirth: personData.dateNaissance,
          placeOfBirthFr: personData.lieuNaissanceFr,
          placeOfBirthAr: personData.lieuNaissanceAr,
          nationalitiesAr: personData.nationalitiesAr,
          nationalitiesFr: personData.nationalities,
          personType: personData.typePersonne,
          phoneNumber: phoneNumber,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        beneficiaire = await Beneficiaire.create(beneficiaireData);
      } catch (apiError: any) {
        console.error("Erreur API ANRPTS:", apiError.response?.data || apiError.message);
        
        // Gestion spécifique des erreurs de l'API ANRPTS
        if (apiError.response?.status === 400) {
          return res.status(400).json({
            message: "NNI invalide ou non trouvé dans la base ANRPTS",
            details: apiError.response?.data?.message || "Vérifiez le format du NNI (10 chiffres)",
          });
        }
        
        if (apiError.response?.status === 401 || apiError.response?.status === 403) {
          return res.status(500).json({
            message: "Erreur d'authentification avec l'API ANRPTS",
            details: "Veuillez contacter l'administrateur système",
          });
        }
        
        return res.status(500).json({
          message: "Erreur lors de la communication avec l'API ANRPTS",
          details: apiError.message,
        });
      }
    }
  
  const beneficiaireCampaignData = {
    beneficiaireId: beneficiaire._id,
    campaignId: campaignId,
    dateAdded: dateAdded,
    productsAllocated: products,
    telephone: phoneNumber,
  };

    const beneficiaireCampaign = await BeneficiaireCampain.create(beneficiaireCampaignData);

    return res.status(201).json({ beneficiaire, beneficiaireCampaign });
  } catch (error: any) {
    console.error("Error creating beneficiaire:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Un bénéficiaire avec ce NNI existe déjà",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Données invalides",
        errors: error.errors,
      });
    }

    return res.status(400).json({
      message: error.message || "Erreur lors de la création",
    });
  }
}
