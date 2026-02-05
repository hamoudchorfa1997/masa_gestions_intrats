import { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Sale from "@/models/Sale";
import BankTransaction from "@/models/BankTransaction";
import LetterOfCredit from "@/models/LetterOfCredit";
import Campaign from "@/models/Campaign";
import mongoose from "mongoose";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    await dbConnect();

    const { campaignId } = req.query;

    // Amount sold: sum of all sales totalAmount filtered by campaign
    const salesPipeline: any[] = [];

    if (campaignId) {
      // Join with AutorisationAchat to filter by campaign
      salesPipeline.push(
        {
          $lookup: {
            from: "autorisationachats",
            localField: "autorisationAchatId",
            foreignField: "_id",
            as: "autorisation",
          },
        },
        { $unwind: "$autorisation" },
        {
          $match: {
            "autorisation.campaignId": new mongoose.Types.ObjectId(
              campaignId as string,
            ),
          },
        },
      );
    }

    salesPipeline.push({
      $group: {
        _id: null,
        total: { $sum: "$totalAmount" },
      },
    });

    const salesResult = await Sale.aggregate(salesPipeline);
    const amountSold = salesResult[0]?.total || 0;

    // Amount of bank deposit: sum of all bank transactions filtered by campaign
    // Link through invoiceNumber: BankTransaction.invoiceNumber -> Sale.invoiceNumber -> AutorisationAchat.campaignId
    const bankDepositsPipeline: any[] = [];

    if (campaignId) {
      bankDepositsPipeline.push(
        {
          $lookup: {
            from: "sales",
            localField: "invoiceNumber",
            foreignField: "invoiceNumber",
            as: "sale",
          },
        },
        { $unwind: { path: "$sale", preserveNullAndEmptyArrays: false } },
        {
          $lookup: {
            from: "autorisationachats",
            localField: "sale.autorisationAchatId",
            foreignField: "_id",
            as: "autorisation",
          },
        },
        { $unwind: "$autorisation" },
        {
          $match: {
            "autorisation.campaignId": new mongoose.Types.ObjectId(
              campaignId as string,
            ),
          },
        },
      );
    }

    bankDepositsPipeline.push({
      $group: {
        _id: null,
        total: { $sum: "$amount" },
      },
    });

    const bankDepositsResult =
      await BankTransaction.aggregate(bankDepositsPipeline);
    const amountBankDeposit = bankDepositsResult[0]?.total || 0;

    // CDD Funding: Calculate from validated Letters of Credit filtered by campaign
    // Using relationship: LetterOfCredit -> Consultation -> Besoin -> Campaign
    const cddFundingPipeline: any[] = [
      {
        $lookup: {
          from: "consultations",
          localField: "consultationId",
          foreignField: "_id",
          as: "consultation",
        },
      },
      { $unwind: "$consultation" },
      {
        $lookup: {
          from: "besoins",
          localField: "consultation.besoinsId",
          foreignField: "_id",
          as: "besoin",
        },
      },
      { $unwind: "$besoin" },
    ];

    if (campaignId) {
      cddFundingPipeline.push({
        $match: {
          "besoin.campaignId": new mongoose.Types.ObjectId(
            campaignId as string,
          ),
          isValidatedByCdd: true,
        },
      });
    } else {
      cddFundingPipeline.push({
        $match: {
          isValidatedByCdd: true,
        },
      });
    }

    cddFundingPipeline.push(
      { $unwind: "$chargedQuantity" },
      {
        $addFields: {
          // Use stored unitPrice if available, otherwise lookup from campaign settings
          itemAmount: {
            $cond: {
              if: { $ifNull: ["$chargedQuantity.unitPrice", false] },
              then: {
                $multiply: [
                  "$chargedQuantity.quantity",
                  "$chargedQuantity.unitPrice",
                ],
              },
              else: null, // Will be calculated via lookup
            },
          },
        },
      },
      {
        $lookup: {
          from: "campaigns",
          let: {
            productId: "$chargedQuantity.productId",
            campaignId: "$besoin.campaignId",
          },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$_id", "$$campaignId"] },
              },
            },
            { $unwind: "$settings" },
            {
              $match: {
                $expr: { $eq: ["$settings.productId", "$$productId"] },
              },
            },
          ],
          as: "campaignSettings",
        },
      },
      {
        $unwind: {
          path: "$campaignSettings",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          amount: {
            $ifNull: [
              "$itemAmount",
              {
                $multiply: [
                  "$chargedQuantity.quantity",
                  { $ifNull: ["$campaignSettings.settings.unitPrice", 0] },
                ],
              },
            ],
          },
          // Convert to MRU if currency is not MRU
          amountInMRU: {
            $cond: {
              if: {
                $and: [
                  { $ne: ["$currency", "MRU"] },
                  { $gt: [{ $ifNull: ["$exchangeRateToMRU", 0] }, 0] },
                ],
              },
              then: {
                $multiply: [
                  {
                    $ifNull: [
                      "$itemAmount",
                      {
                        $multiply: [
                          "$chargedQuantity.quantity",
                          {
                            $ifNull: [
                              "$campaignSettings.settings.unitPrice",
                              0,
                            ],
                          },
                        ],
                      },
                    ],
                  },
                  { $ifNull: ["$exchangeRateToMRU", 1] },
                ],
              },
              else: {
                $ifNull: [
                  "$itemAmount",
                  {
                    $multiply: [
                      "$chargedQuantity.quantity",
                      { $ifNull: ["$campaignSettings.settings.unitPrice", 0] },
                    ],
                  },
                ],
              },
            },
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amountInMRU" },
        },
      },
    );

    const cddFundingResult = await LetterOfCredit.aggregate(cddFundingPipeline);
    const amountCDD = cddFundingResult[0]?.total || 0;

    // All amounts are now in MRU
    const cddCurrency = "MRU";

    // Amount to be paid by MA: Calculate percentage that MA needs to pay from sales
    // MA pays the subsidy percentage (subsidyRate) of the total sales filtered by campaign
    const maPaidPipeline: any[] = [];

    if (campaignId) {
      maPaidPipeline.push(
        {
          $lookup: {
            from: "autorisationachats",
            localField: "autorisationAchatId",
            foreignField: "_id",
            as: "autorisation",
          },
        },
        { $unwind: "$autorisation" },
        {
          $match: {
            "autorisation.campaignId": new mongoose.Types.ObjectId(
              campaignId as string,
            ),
          },
        },
      );
    }

    maPaidPipeline.push(
      { $unwind: "$soldProducts" },

      {
        $project: {
          maAmount: {
            $multiply: [
              "$soldProducts.quantity",
              "$soldProducts.unitPrice",
              {
                $divide: ["$soldProducts.subsidyRate", 100],
              },
            ],
          },
        },
      },

      {
        $group: {
          _id: null,
          total: { $sum: "$maAmount" },
        },
      },
    );

    const maPaidResult = await Sale.aggregate(maPaidPipeline);
    const amountMA = maPaidResult[0]?.total || 0;

    res.status(200).json({
      amountSold,
      amountBankDeposit,
      amountCDD,
      amountMA,
      cddCurrency,
    });
  } catch (error: any) {
    console.error("Error fetching statistics:", error);
    res.status(500).json({
      message: "Error fetching statistics",
      error: error.message,
    });
  }
}
