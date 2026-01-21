// import type { NextApiRequest, NextApiResponse } from "next";
// import dbConnect from "@/lib/db";
// import Product from "@/models/Product";
// import { PaginatedResponse } from "@/types/api";
// import { IProduct } from "@/models";

// export default async function handler(
//   req: NextApiRequest,
//   res: NextApiResponse
// ) {
//   await dbConnect();

//     if(req.method === "PUT") {
//         return handlePut(req,res);
//     } else if(req.method === "GET") {
//       return handleGet(req,res);
//     } else {
//         return res.status(405).json({ message: "Method not allowed" });
//   }

// }

// async function handleGet(req: NextApiRequest, res:NextApiResponse){
//   const { id } = req.query;

//   if (!id && typeof id !== "string") {
//     res.status(401).json({message: "Product ID invalid"});
//   }
//   const product = await Product.findById(id);
//   console.log("id:", id);
//   console.log("product:", product)
//   res.status(200).json(product);

// }


// async function handlePut(req: NextApiRequest, res: NextApiResponse) {
//   try {
//     const { id } = req.query;
//     const updatedData = req.body;

//     console.log("req", req)
//     if (!id) {
//       return res.status(400).json({ message: "ID est requis" });
//     }

//     const product = await Product.updateOne({_id: id}, updatedData);

//     if (!product) {
//       return res.status(404).json({ message: "Produit non trouvé" });
//     }

//     return res.status(200).json(product);
//   } catch (error: any) {
//     console.error("Error updating product:", error);

//     if (error.code === 11000) {
//       return res.status(400).json({
//         message: "Un produit avec ce nom existe déjà",
//       });
// if(req.method === "PUT") {
//         return handlePut(req,res);
//     } else {
//         return res.status(405).json({ message: "Method not allowed" });
//   }    }
//     if (error.name === "ValidationError") {
//       return res.status(400).json({
//         message: "Données invalides",
//         errors: error.errors,
//       });
//     }

//     return res.status(400).json({
//       message: error.message || "Erreur lors de la mise à jour",
//     });
//   }
// }
import type { NextApiRequest, NextApiResponse } from "next";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import { IProduct } from "@/models";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  await dbConnect();

  const { id } = req.query;

  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "ID invalide" });
  }

  switch (req.method) {
    case "GET":
      return handleGet(id, res);
    case "PUT":
      return handlePut(id, req, res);
    default:
      return res.status(405).json({ message: "Method not allowed" });
  }
}

async function handleGet(id: string, res: NextApiResponse<IProduct>) {
  try {
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Produit non trouvé" } as any);
    }

    return res.status(200).json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    return res.status(500).json({ message: "Internal server error" } as any);
  }
}

async function handlePut(
  id: string,
  req: NextApiRequest,
  res: NextApiResponse<IProduct>
) {
  try {
    const updatedData = req.body;

    const product = await Product.findByIdAndUpdate(
      id,
      updatedData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({ message: "Produit non trouvé" } as any);
    }

    return res.status(200).json(product);
  } catch (error: any) {
    console.error("Error updating product:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        message: "Un produit avec ce nom existe déjà",
      } as any);
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Données invalides",
        errors: error.errors,
      } as any);
    }

    return res.status(400).json({
      message: error.message || "Erreur lors de la mise à jour",
    } as any);
  }
}