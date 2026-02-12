// {
//     "_id": "surface_mock_001",
//     "code_surface": "MA-SURF-ZA-001", // Code unique de la parcelle
//     "region": "Zone A",
//     "commune": "Commune X",
//     "superficie_ha": 15.5,
//     "location": {
//       "type": "Polygon",
//       "coordinates": [
//         [
//           [-16.1234, 15.1234],
//           [-16.1245, 15.1234],
//           [-16.1245, 15.1245],
//           [-16.1234, 15.1245],
//           [-16.1234, 15.1234]
//         ]
//       ] // Géométrie prédictive (Coordonnées)
//     },
//     "soil_type": "Clay", // Type de sol prédictif
//     "last_analysis_date": "2026-01-01"
//   },

import mongoose, { Schema, Document } from "mongoose";

export interface ICultivableSurface extends Document {
  code_surface: string;
  region: string;
  commune: string;
  superficie_ha: number;
  location: {
    type: string;
    coordinates: number[][][];
  };
  soil_type: string;
  last_analysis_date: Date;
}

const CultivableSurfaceSchema = new Schema<ICultivableSurface>(
  {
    code_surface: {
      type: String,
      required: true,
      unique: true,
    },
    region: {
      type: String,
      required: true,
    },
    commune: {
      type: String,
      required: true,
    },
    superficie_ha: {
      type: Number,
      required: true,
    },
    location: {
      type: {
        type: String,
        enum: ["Polygon"],
        required: true,
      },
      coordinates: {
        type: [[[Number]]],
        required: true,
      },
    },
    soil_type: {
      type: String,
      required: true,
    },
    last_analysis_date: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

const CultivableSurface = mongoose.model<ICultivableSurface>(
  "CultivableSurface",
  CultivableSurfaceSchema,
);

export default CultivableSurface;
