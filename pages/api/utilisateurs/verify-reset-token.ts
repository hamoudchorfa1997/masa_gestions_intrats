import type { NextApiRequest, NextApiResponse } from "next";
import { hash } from "bcryptjs";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import PasswordResetToken from "@/models/PasswordResetToken";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method === "GET") {
    return handleVerifyToken(req, res);
  }

  if (req.method === "POST") {
    return handleResetPassword(req, res);
  }

  return res.status(405).json({ message: "Method not allowed" });
}

async function handleVerifyToken(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({
        message: "Token is required",
      });
    }

    // Find the reset token
    const resetToken = await PasswordResetToken.findOne({
      token: token as string,
      used: false,
      expiresAt: { $gt: new Date() }, // Token must not be expired
    }).populate("userId", "email userName fullName");

    if (!resetToken) {
      return res.status(400).json({
        message: "Invalid or expired reset token",
        valid: false,
      });
    }

    return res.status(200).json({
      message: "Token is valid",
      valid: true,
      user: {
        id: (resetToken.userId as any)._id,
        email: (resetToken.userId as any).email,
        userName: (resetToken.userId as any).userName,
        fullName: (resetToken.userId as any).fullName,
      },
    });
  } catch (error) {
    console.error("Error verifying reset token:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}

async function handleResetPassword(req: NextApiRequest, res: NextApiResponse) {
  await dbConnect();

  try {
    const { token, password, passwordConfirmation } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        message: "Token and password are required",
      });
    }

    if (password !== passwordConfirmation) {
      return res.status(400).json({
        message: "Passwords do not match",
      });
    }

    if (password.length < 7) {
      return res.status(400).json({
        message: "Password must be at least 7 characters long",
      });
    }

    // Find and verify the reset token
    const resetToken = await PasswordResetToken.findOne({
      token,
      used: false,
      expiresAt: { $gt: new Date() },
    });

    if (!resetToken) {
      return res.status(400).json({
        message: "Invalid or expired reset token",
      });
    }

    // Hash the new password
    const hashedPassword = await hash(password, 12);

    // Update user password
    await User.findByIdAndUpdate(resetToken.userId, {
      password: hashedPassword,
    });

    // Mark token as used
    await PasswordResetToken.findByIdAndUpdate(resetToken._id, {
      used: true,
    });

    return res.status(200).json({
      message: "Password has been successfully reset",
    });
  } catch (error) {
    console.error("Error resetting password:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}
