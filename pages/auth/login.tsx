import React, { useState, ReactElement } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { GetServerSidePropsContext, GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { signIn } from "next-auth/react";
import { useRouter } from "next/router";
import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { t } = useTranslation();
  const router = useRouter();
  const isArabic = router.locale === "ar";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        userName: username, // Important: utiliser userName au lieu de username
        password,
        redirect: false,
      });

      if (result?.error) {
        // Traduire les erreurs si nécessaire
        if (result.error === "Utilisateur non trouvé") {
          setError(t("auth.errors.userNotFound") || result.error);
        } else if (result.error === "Mot de passe incorrect") {
          setError(t("auth.errors.incorrectPassword") || result.error);
        } else if (result.error === "Compte désactivé") {
          setError(t("auth.errors.accountDisabled") || result.error);
        } else {
          setError(result.error);
        }
      } else {
        // Connexion réussie
        router.push("/"); // Ou la page de votre choix
      }
    } catch (error) {
      console.error("Login error:", error);
      setError(t("auth.errors.generic") || "Une erreur s'est produite");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen relative flex items-center justify-center"
      dir={isArabic ? "rtl" : "ltr"}
      suppressHydrationWarning>
      {/* Background Image - Full Screen */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/background-login.png"
          alt="Agricultural background"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/30"></div>
      </div>

      {/* Form Card - Centered */}
      <div
        className={`absolute z-10 w-[90%] sm:w-full max-w-lg min-h-[80vh] mx-2 ${isArabic ? "sm:right-[20%]" : "sm:left-[20%]"} bg-white/60 rounded-lg shadow-xl px-2 sm:px-8 py-16`}
        suppressHydrationWarning>
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-8">
          <div className="mb-4">
            <Image
              src="/images/logo.png"
              alt="MASA Logo"
              width={160}
              height={160}
              priority
            />
          </div>
          <h1
            className="text-center text-xl font-semibold text-gray-900 my-5"
            suppressHydrationWarning>
            {t("app.title")}
          </h1>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Username Field */}
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium text-gray-700 mb-2"
              suppressHydrationWarning>
              {t("auth.username")}
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t("auth.usernamePlaceholder")}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white text-gray-900 placeholder-gray-500"
              required
              disabled={loading}
              suppressHydrationWarning
            />
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-2"
              suppressHydrationWarning>
              {t("auth.password")}
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder=""
                className={`w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white text-gray-900 placeholder-gray-500 ${isArabic ? "pl-10" : "pr-10"}`}
                required
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-900 focus:outline-none ${isArabic ? "left-3" : "right-3"}`}
                disabled={loading}>
                {showPassword ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.098m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center">
            <input
              id="remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 cursor-pointer accent-primary"
              disabled={loading}
            />
            <label
              htmlFor="remember"
              className="ml-2 block text-sm text-gray-700 cursor-pointer"
              suppressHydrationWarning>
              {t("auth.rememberMe")}
            </label>
          </div>

          {/* Login Button */}
          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold"
            variant="default"
            disabled={loading}
            suppressHydrationWarning>
            {loading ? t("auth.loggingIn") || "Connexion..." : t("auth.login")}
          </Button>
        </form>
      </div>
    </div>
  );
}

Login.getLayout = (page: ReactElement) => page;

export default Login;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const session = await getServerSession(
    context.req as GetServerSidePropsContext["req"],
    context.res,
    authOptions,
  );

  // Si l'utilisateur est déjà connecté, le rediriger
  if (session) {
    return {
      redirect: {
        destination: "/",
        permanent: false,
      },
    };
  }

  return {
    props: {
      ...(await serverSideTranslations(context.locale ?? "fr", ["common"])),
    },
  };
}
