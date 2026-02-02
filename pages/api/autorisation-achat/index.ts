import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import AutorisationAchat from "@/models/AutorisationAchat";
import BeneficiaireCampain from "@/models/BeneficiaireCampain";
import User from "@/models/User";
import mongoose from "mongoose";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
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

// Get autorisation by beneficiaire and campaign
async function handleGet(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { beneficiaireId, campaignId } = req.query;

    if (!beneficiaireId || !campaignId) {
      return res.status(400).json({
        message: "beneficiaireId and campaignId are required",
      });
    }

    const autorisation = await AutorisationAchat.findOne({
      beneficiaireId,
      campaignId,
    })
      .populate("beneficiaireId", "nameFr nameAr nni phoneNumber")
      .populate("campaignId", "name startDate endDate")
      .populate("products.productId", "name unit")
      .populate("validatedBy", "name email");

    if (!autorisation) {
      return res.status(404).json({
        message: "Autorisation not found",
        exists: false,
      });
    }

    return res.status(200).json({
      success: true,
      data: autorisation,
      exists: true,
    });
  } catch (error) {
    console.error("Error fetching autorisation:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

// Create autorisation (validate beneficiary)
async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { beneficiaireCampaignId } = req.body;

    if (!beneficiaireCampaignId) {
      return res.status(400).json({
        message: "beneficiaireCampaignId is required",
      });
    }

    // TODO: Get current user from session/auth when available
    // For now, we'll use a default system user or the first user in the database
    let validatorUserId: mongoose.Types.ObjectId;

    try {
      // Try to get the first user from the database as validator
      const User =
        mongoose.models.User || (await import("@/models/User")).default;
      const firstUser = await User.findOne({});

      if (!firstUser) {
        // If no user exists, create a temporary ObjectId
        // In production, this should be replaced with proper auth
        validatorUserId = new mongoose.Types.ObjectId();
        console.warn("No user found for validation, using temporary ID");
      } else {
        validatorUserId = firstUser._id;
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      validatorUserId = new mongoose.Types.ObjectId();
    }

    // Fetch beneficiary campaign data
    const beneficiaireCampaign = await BeneficiaireCampain.findById(
      beneficiaireCampaignId,
    )
      .populate("beneficiaireId")
      .populate("campaignId")
      .populate("productsAllocated.productId");

    if (!beneficiaireCampaign) {
      console.error("Beneficiary campaign not found:", beneficiaireCampaignId);
      return res.status(404).json({
        message: "Beneficiary campaign not found",
      });
    }

    console.log("Beneficiary campaign found:", {
      id: beneficiaireCampaign._id,
      beneficiaire: beneficiaireCampaign.beneficiaireId?._id,
      campaign: beneficiaireCampaign.campaignId?._id,
      products: beneficiaireCampaign.productsAllocated?.length,
    });

    // Check if autorisation already exists
    const existingAutorisation = await AutorisationAchat.findOne({
      beneficiaireId: beneficiaireCampaign.beneficiaireId._id,
      campaignId: beneficiaireCampaign.campaignId._id,
    });

    if (existingAutorisation) {
      console.log(
        "Autorisation already exists, returning existing:",
        existingAutorisation._id,
      );

      // Return existing autorisation instead of error
      const populatedExisting = await AutorisationAchat.findById(
        existingAutorisation._id,
      )
        .populate("beneficiaireId", "nameFr nameAr nni phoneNumber")
        .populate("campaignId", "name startDate endDate")
        .populate("products.productId", "name unit")
        .populate("validatedBy", "name email");

      return res.status(200).json({
        success: true,
        message: "Autorisation already exists",
        data: populatedExisting,
      });
    }

    // Get first product from productsAllocated (based on your schema structure)
    const firstProduct = beneficiaireCampaign.productsAllocated?.[0];

    if (!firstProduct || !firstProduct.productId) {
      console.error(
        "No products allocated:",
        beneficiaireCampaign.productsAllocated,
      );
      return res.status(400).json({
        message: "No products allocated to this beneficiary",
      });
    }

    console.log("Creating autorisation with product:", {
      productId: firstProduct.productId._id || firstProduct.productId,
      quantity: firstProduct.quantity,
    });

    // Create autorisation
    const autorisation = await AutorisationAchat.create({
      beneficiaireId: beneficiaireCampaign.beneficiaireId._id,
      campaignId: beneficiaireCampaign.campaignId._id,
      products: {
        productId: firstProduct.productId._id || firstProduct.productId,
        quantity: firstProduct.quantity,
      },
      areaHa: beneficiaireCampaign.areaHa || 0,
      isValidated: true,
      validatedBy: validatorUserId,
      createdAt: new Date(),
    });

    // Populate the created autorisation for response
    const populatedAutorisation = await AutorisationAchat.findById(
      autorisation._id,
    )
      .populate("beneficiaireId", "nameFr nameAr nni phoneNumber")
      .populate("campaignId", "name startDate endDate")
      .populate("products.productId", "name unit")
      .populate("validatedBy", "name email");

    return res.status(201).json({
      success: true,
      message: "Beneficiary validated successfully",
      data: populatedAutorisation,
    });
  } catch (error) {
    console.error("Error creating autorisation:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
