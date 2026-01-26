export type LetterOfCredit = {
  _id: string;
  consultationId: string;
  bankName?: string;
  openedAt: string;
  confirmedAt: string;
  isValidatedByCdd: boolean;
  validatedAt: string;
  chargedQuantity: {
    productId: string;
    quantity: number;
  }[];
  documents?: string[];
  createdAt: string;
  updatedAt: string;
};
