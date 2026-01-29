import mongoose, { Schema, Document } from "mongoose";

export interface IBeneficiaire extends Document {
  nni: string;
  nameFr: string;
  nameAr: string;
  fatherNameFr: string;
  fatherNameAr: string;
  gender: string;
  dateOfBirth: Date;
  placeOfBirthFr: string;
  placeOfBirthAr: string;
  nationalitiesAr: string[];
  nationalitiesFr: string[];
  personType?: string;
  authUUID?: string;
  image?: string;
  phoneNumber?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const BeneficiaireSchema = new Schema<IBeneficiaire>(
  {
    nni: {
      type: String,
      required: true,
      unique: true,
      minLength: 10,
      maxLength: 10,
      validate: {
        validator: function (v: string) {
          // Skip validation in development if SKIP_NNI_VALIDATION is set
          if (process.env.SKIP_NNI_VALIDATION === 'true') {
            return true;
          }
          return Number(v) % 97 === 1;
        },
        message: "NNI must be a valid NNI (NNI % 97 must equal 1)",
      },
    },
    nameFr: {
      type: String,
      required: true,
    },
    nameAr: {
      type: String,
      required: true,
    },
    fatherNameFr: {
      type: String,
      required: true,
    },
    fatherNameAr: {
      type: String,
      required: true,
    },
    gender: {
      type: String,
      required: true,
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    placeOfBirthFr: {
      type: String,
      required: true,
    },
    placeOfBirthAr: {
      type: String,
      required: true,
    },
    nationalitiesAr: {
      type: [String],
      required: true,
    },
    nationalitiesFr: {
      type: [String],
      required: true,
    },
    personType: {
      type: String,
      required: true,
    },
    authUUID: {
      type: String,
    },
    image: {
      type: String,
    },
    phoneNumber: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      required: true,
    },
    updatedAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Beneficiaire ||
  mongoose.model<IBeneficiaire>("Beneficiaire", BeneficiaireSchema);
