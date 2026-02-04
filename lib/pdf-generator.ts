// Note: jsPDF needs to be installed first
// Run: npm install jspdf

import { jsPDF } from "jspdf";

interface AutorisationData {
  _id: string;
  beneficiaireId: {
    nameFr: string;
    nameAr?: string;
    nni: string;
    phoneNumber: string;
    address?: string;
  };
  campaignId: {
    name: string;
    startDate: Date;
    endDate: Date;
  };
  products: {
    productId: {
      name: string;
      unit: string;
      price?: number;
    };
    quantity: number;
  };
  areaHa: number;
  isValidated: boolean;
  validatedBy: {
    name: string;
    email?: string;
  };
  createdAt: Date;
  ReceptionSchema: {
    receivedAt: Date;
    hasDamages: Boolean;

    documents: [String];
    //
  };
  letterOfCreditId: {
    bankName: String;
  };
  receivedProductSchema: {
    quantity: Number;
    qualityStatus: String;
  };
  receptionId: {
    receivedAt: Date;
  };
}

type ReceptionData = any;

export const generateAutorisationAchatPDF = (data: AutorisationData) => {
  const doc = new jsPDF();

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  let currentY = 20;

  // Header - Title
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("AUTORISATION D'ACHAT", pageWidth / 2, currentY, {
    align: "center",
  });

  currentY += 10;
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(
    "Ministère de l'Agriculture et de l'Élevage",
    pageWidth / 2,
    currentY,
    { align: "center" },
  );

  currentY += 15;

  // Line separator
  doc.setLineWidth(0.5);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 15;

  // Autorisation Details
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("INFORMATIONS DE L'AUTORISATION", margin, currentY);
  currentY += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  // Autorisation number
  doc.text(`Numéro d'autorisation: ${data._id}`, margin, currentY);
  currentY += 6;

  // Validation date
  const validationDate = new Date(data.createdAt).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  doc.text(`Date de validation: ${validationDate}`, margin, currentY);
  currentY += 6;

  // Campaign
  doc.text(`Campagne: ${data.campaignId.name}`, margin, currentY);
  currentY += 6;

  // Campaign period
  const startDate = new Date(data.campaignId.startDate).toLocaleDateString(
    "fr-FR",
  );
  const endDate = new Date(data.campaignId.endDate).toLocaleDateString("fr-FR");
  doc.text(`Période: ${startDate} - ${endDate}`, margin, currentY);
  currentY += 15;

  // Beneficiary Information
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("BÉNÉFICIAIRE", margin, currentY);
  currentY += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  doc.text(`Nom: ${data.beneficiaireId.nameFr}`, margin, currentY);
  currentY += 6;

  if (data.beneficiaireId.nameAr) {
    doc.text(`الاسم: ${data.beneficiaireId.nameAr}`, margin, currentY);
    currentY += 6;
  }

  doc.text(`NNI: ${data.beneficiaireId.nni}`, margin, currentY);
  currentY += 6;

  doc.text(`Téléphone: ${data.beneficiaireId.phoneNumber}`, margin, currentY);
  currentY += 6;

  if (data.beneficiaireId.address) {
    doc.text(`Adresse: ${data.beneficiaireId.address}`, margin, currentY);
    currentY += 6;
  }

  doc.text(`Superficie cultivée: ${data.areaHa} ha`, margin, currentY);
  currentY += 15;

  // Product Information
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("PRODUIT AUTORISÉ", margin, currentY);
  currentY += 8;

  // Table header
  doc.setFillColor(230, 230, 230);
  doc.rect(margin, currentY, pageWidth - 2 * margin, 8, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Produit", margin + 2, currentY + 5);
  doc.text("Quantité", pageWidth / 2, currentY + 5);
  if (data.products.productId.price) {
    doc.text("Prix Unitaire", pageWidth - margin - 40, currentY + 5);
  }
  currentY += 8;

  // Table content
  doc.setFont("helvetica", "normal");
  doc.rect(margin, currentY, pageWidth - 2 * margin, 8);
  doc.text(data.products.productId.name, margin + 2, currentY + 5);
  doc.text(
    `${data.products.quantity} ${data.products.productId.unit}`,
    pageWidth / 2,
    currentY + 5,
  );
  if (data.products.productId.price) {
    doc.text(
      `${data.products.productId.price} MRU`,
      pageWidth - margin - 40,
      currentY + 5,
    );
  }
  currentY += 15;

  // Important Notice
  currentY += 5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("IMPORTANT:", margin, currentY);
  currentY += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const notices = [
    "• Cette autorisation est valable uniquement pour la campagne mentionnée ci-dessus.",
    "• Le bénéficiaire doit présenter cette autorisation lors de l'achat.",
    "• Cette autorisation n'est pas transférable.",
    "• Les quantités mentionnées sont les limites maximales autorisées.",
  ];

  notices.forEach((notice) => {
    doc.text(notice, margin, currentY);
    currentY += 5;
  });

  currentY += 10;

  // Validation information
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(`Validé par: ${data.validatedBy.name}`, margin, currentY);
  currentY += 5;

  if (data.validatedBy.email) {
    doc.setFont("helvetica", "normal");
    doc.text(`Email: ${data.validatedBy.email}`, margin, currentY);
  }

  // Footer
  currentY = pageHeight - 30;
  doc.setLineWidth(0.3);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 5;

  doc.setFontSize(8);
  doc.setFont("helvetica", "italic");
  doc.text(
    "Ce document a été généré électroniquement et est valable sans signature.",
    pageWidth / 2,
    currentY,
    { align: "center" },
  );
  currentY += 4;
  doc.text(
    `Généré le ${new Date().toLocaleString("fr-FR")}`,
    pageWidth / 2,
    currentY,
    { align: "center" },
  );

  // Generate filename
  const filename = `Autorisation_${data.beneficiaireId.nameFr.replaceAll(/\s+/g, "_")}_${data._id.slice(-6)}.pdf`;

  // Save the PDF
  doc.save(filename);
};

export const generatePvReceiptPDF = (data: any) => {
  const doc = new jsPDF();

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  let currentY = 20;

  /* =======================
     HEADER
  ======================= */
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("PROCÈS-VERBAL DE RÉCEPTION", pageWidth / 2, currentY, {
    align: "center",
  });

  currentY += 10;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(
    "Ministère de l'Agriculture et de l'Élevage",
    pageWidth / 2,
    currentY,
    { align: "center" },
  );

  currentY += 15;
  doc.setLineWidth(0.5);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 15;

  /* =======================
     INFORMATIONS RÉCEPTION
  ======================= */
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("INFORMATIONS DE LA RÉCEPTION", margin, currentY);
  currentY += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  doc.text(
    `Numéro de réception : ${data._id.toString().toUpperCase()}`,
    margin,
    currentY,
  );
  currentY += 6;

  const receivedAt = data.receivedAt
    ? new Date(data.receivedAt).toLocaleDateString("fr-FR")
    : "-";
  doc.text(`Date de réception : ${receivedAt}`, margin, currentY);
  currentY += 6;

  doc.text(`Campagne : ${data.campaign?.name ?? "-"}`, margin, currentY);
  currentY += 6;

  doc.text(
    `Banque (Lettre de crédit) : ${data.letterOfCredit?.bankName ?? "-"}`,
    margin,
    currentY,
  );
  currentY += 15;

  /* =======================
     TABLE PRODUITS
  ======================= */
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("DÉTAIL DES PRODUITS REÇUS", margin, currentY);
  currentY += 8;

  // Table header
  doc.setFillColor(230, 230, 230);
  doc.rect(margin, currentY, pageWidth - 2 * margin, 8, "F");

  doc.setFontSize(9);
  doc.text("Produit", margin + 2, currentY + 5);
  doc.text("Quantité", pageWidth / 2 - 10, currentY + 5);
  doc.text("État qualité", pageWidth - margin - 40, currentY + 5);
  currentY += 8;

  doc.setFont("helvetica", "normal");

  data.receivedProducts.forEach((item: any) => {
    if (currentY > pageHeight - 40) {
      doc.addPage();
      currentY = 20;
    }

    doc.rect(margin, currentY, pageWidth - 2 * margin, 8);

    doc.text(item.product?.name ?? "-", margin + 2, currentY + 5);

    doc.text(
      `${item.quantity} ${item.product?.unit ?? ""}`,
      pageWidth / 2 - 10,
      currentY + 5,
    );

    doc.text(item.qualityStatus ?? "-", pageWidth - margin - 40, currentY + 5);

    currentY += 8;
  });

  currentY += 10;

  /* =======================
     MENTION
  ======================= */
  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.text(
    "Le présent procès-verbal atteste que les produits mentionnés ci-dessus ont été réceptionnés conformément aux procédures en vigueur.",
    margin,
    currentY,
    { maxWidth: pageWidth - 2 * margin },
  );

  /* =======================
     FOOTER
  ======================= */
  currentY = pageHeight - 25;
  doc.setLineWidth(0.3);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 6;

  doc.setFontSize(8);
  doc.text(
    `Généré le ${new Date().toLocaleString("fr-FR")}`,
    pageWidth / 2,
    currentY,
    { align: "center" },
  );

  /* =======================
     SAVE
  ======================= */
  const filename = `PV_Reception_${data._id.slice(-6)}.pdf`;
  //   doc.save(filename);
  const pdfBlob = doc.output("bloburl");
  window.open(pdfBlob, "_blank");
};
