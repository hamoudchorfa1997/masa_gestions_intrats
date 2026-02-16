/**
 * Script to fix consultation that was created without workflowId
 * Run with: npx ts-node scripts/fix-consultation-workflow.ts
 */

import mongoose from "mongoose";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI || "";

async function fixConsultationWorkflow() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error("Database connection not established");
    }

    const consultationId = "698f3e2ea8da425b981983d1";

    // Check current consultation state
    const consultation = await db
      .collection("consultations")
      .findOne({ _id: new mongoose.Types.ObjectId(consultationId) });

    if (!consultation) {
      console.log("Consultation not found");
      return;
    }

    console.log("Current consultation:", JSON.stringify(consultation, null, 2));

    // Determine the correct workflow status based on consultation state
    // Since it has selectedFournisseurId and isSelected offer, it's at OFFERS_SELECTED
    const workflowStatus = "OFFERS_SELECTED";

    // Create workflow for this consultation
    const workflowResult = await db.collection("workflows").insertOne({
      status: workflowStatus,
      workflowHistory: [
        {
          status: "CONSULTATION_OPENED",
          changedAt: consultation.createdAt,
          entityId: new mongoose.Types.ObjectId(consultationId),
          entityType: "Consultation",
        },
        {
          status: "OFFERS_SELECTED",
          changedAt: consultation.updatedAt,
          entityId: new mongoose.Types.ObjectId(consultationId),
          entityType: "Consultation",
        },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log("Created workflow:", workflowResult.insertedId);

    // Update consultation with workflowId and remove old status field
    const updateResult = await db.collection("consultations").updateOne(
      { _id: new mongoose.Types.ObjectId(consultationId) },
      {
        $set: { workflowId: workflowResult.insertedId },
        $unset: { status: "" },
      }
    );

    console.log("Updated consultation:", updateResult.modifiedCount, "documents");

    // Verify
    const updatedConsultation = await db
      .collection("consultations")
      .findOne({ _id: new mongoose.Types.ObjectId(consultationId) });

    console.log(
      "Updated consultation:",
      JSON.stringify(updatedConsultation, null, 2)
    );

    console.log("Done!");
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await mongoose.disconnect();
  }
}

fixConsultationWorkflow();
