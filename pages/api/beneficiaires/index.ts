import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Beneficiaire from "@/models/Beneficiaire";
import { PaginatedResponse } from "@/types/api";
import { IBeneficiaire } from "@/models";
import axios from "axios";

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

    const { nni, phoneNumber } = req.body;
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
    // if response is not successful
    if (response.status !== 200) {
      return res.status(400).json({
        message: "Erreur lors de la récupération des données de la personne",
      });
    }
    const person = response.data.personne;
    const newBeneficiaire = new Beneficiaire({
      nni: person.nni,
      nameFr: person.prenomFr,
      nameAr: person.prenomAr,
      fatherNameFr: person.perePrenomFr,
      fatherNameAr: person.perePrenomAr,
      gender: person.sexeCode,
      dateOfBirth: person.dateNaissance,
      placeOfBirthFr: person.lieuNaissanceFr,
      placeOfBirthAr: person.lieuNaissanceAr,
      nationalitiesAr: person.nationalitiesAr,
      nationalitiesFr: person.nationalities,
      personType: person.typePersonne,
      phoneNumber: phoneNumber,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await newBeneficiaire.save();


    return res.status(201).json({ person: response.data.personne });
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
