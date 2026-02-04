import type { NextApiRequest, NextApiResponse } from "next";
import { randomBytes } from "crypto";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import PasswordResetToken from "@/models/PasswordResetToken";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { PERMISSIONS } from "@/constants/permissions";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  await dbConnect();

  try {
    // Verify admin authentication
    const session = await getServerSession(req, res, authOptions);

    if (!session?.user) {
      return res.status(401).json({
        message: "Unauthorized - Please log in",
      });
    }

    const sessionUser = session.user as any;
    const userPermissions = sessionUser.permissions || [];

    // Check if user has required permission
    const Role = (await import("@/models/Role")).default;
    const userRole = await Role.findById(sessionUser.roleId);
    const isSuperAdmin =
      userRole && ["root", "super_admin", "admin"].includes(userRole.name);

    const hasPermission =
      userPermissions.includes(PERMISSIONS.USER.RESET_PASSWORD) || isSuperAdmin;

    if (!hasPermission) {
      return res.status(403).json({
        message:
          "Forbidden - You don't have permission to reset user passwords",
      });
    }

    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        message: "User ID is required",
      });
    }

    // Verify user exists
    const user = await User.findById(userId).select("email");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Delete any existing unused tokens for this user
    await PasswordResetToken.deleteMany({
      userId,
      used: false,
    });

    // Generate unique token
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create password reset token
    await PasswordResetToken.create({
      userId,
      token,
      expiresAt,
    });

    // Send email to user with reset link
    const resetLink = `${process.env.NEXTAUTH_URL}/password-reset?token=${token}`;

    console.log(`[PASSWORD RESET] Reset link for user ${userId}: ${resetLink}`);

    // Import and send email
    const { sendPasswordResetEmail } =
      await import("@/lib/email/passwordReset");
    await sendPasswordResetEmail({
      userEmail: user.email,
      userName: user.userName,
      resetLink,
      expiresInHours: 24,
    });

    return res.status(200).json({
      message: "Password reset link has been sent to the user's email",
      // Only for development - remove in production
      ...(process.env.NODE_ENV === "development" && { resetLink }),
    });
  } catch (error) {
    console.error("Error requesting password reset:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}
