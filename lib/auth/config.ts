import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import RolePermission from "@/models/RolePermission";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        userName: { label: "Nom d'utilisateur", type: "text" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.userName || !credentials?.password) {
          throw new Error("Nom d'utilisateur et mot de passe requis");
        }

        try {
          await dbConnect();
        } catch (error) {
          console.error("Database connection error:", error);
          throw new Error(
            "Service temporairement indisponible. Veuillez réessayer dans quelques minutes.",
          );
        }

        // Rechercher l'utilisateur avec le password
        const user = await User.findOne({
          userName: credentials.userName,
        }).select("+password");

        if (!user) {
          throw new Error("Nom d'utilisateur ou mot de passe incorrect");
        }

        // Vérifier si l'utilisateur est actif
        if (!user.isActive) {
          throw new Error("Compte désactivé");
        }

        // Vérifier le mot de passe
        const isPasswordValid = await compare(
          credentials.password,
          user.password,
        );

        if (!isPasswordValid) {
          throw new Error("Nom d'utilisateur ou mot de passe incorrect");
        }

        // Fetch permissions for this role
        const permissions = await RolePermission.find({
          roleId: user.roleId,
        }).select("permission");

        // Retourner les données de l'utilisateur
        return {
          id: user._id.toString(),
          userName: user.userName,
          email: user.email,
          fullName: user.fullName,
          roleId: user.roleId.toString(),
          institutionId: user.institutionId.toString(),
          permissions: permissions.map((p) => p.permission),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.userName = user.userName;
        token.fullName = user.fullName;
        token.roleId = user.roleId;
        token.institutionId = user.institutionId;
        token.permissions = user.permissions;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.userName = token.userName as string;
        session.user.fullName = token.fullName as string;
        session.user.roleId = token.roleId as string;
        session.user.institutionId = token.institutionId as string;
        session.user.permissions = token.permissions as string[];
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
};
