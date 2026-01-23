// app/api/auth/[...nextauth]/route.ts
import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import dbConnect from "@/lib/db"; // connexion DB
import User from "@/models/User";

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

        await dbConnect();

        // Rechercher l'utilisateur avec le password
        const user = await User.findOne({
          userName: credentials.userName,
        }).select("+password");

        if (!user) {
          throw new Error("Utilisateur non trouvé");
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
          throw new Error("Mot de passe incorrect");
        }

        // Retourner les données de l'utilisateur
        return {
          id: user._id.toString(),
          userName: user.userName,
          email: user.email,
          fullName: user.fullName,
          roleId: user.roleId.toString(),
          institutionId: user.institutionId.toString(),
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
      }
      return session;
    },
  },
  pages: {
    signIn: "/login", // Page de connexion personnalisée
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
