import mongoose, { Schema} from "mongoose";


export interface IProduct extends Document {
  name: string;
  unit: string;
  capacityHa: number;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: true,
    },
    unit: {
      type: String,
      required: true,
      enum: ["kg", "ton","littre"],
    },
    capacityHa: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Product ||
  mongoose.model<IProduct>("Product", ProductSchema);
