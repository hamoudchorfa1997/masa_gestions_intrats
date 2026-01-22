import React, { useState, ReactElement } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { GetStaticPropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const { t } = useTranslation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement login logic
    console.log("Login attempt:", { username, password, rememberMe });
  };

  return (
    <div
      className="min-h-screen relative flex items-center justify-center"
      suppressHydrationWarning
    >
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
        className="absolute z-10 w-[90%] sm:w-full max-w-lg min-h-[80vh] mx-2 sm:left-[20%] bg-white/60 rounded-lg shadow-xl px-2 sm:px-8 py-16"
        suppressHydrationWarning
      >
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
          <h1 className="text-center text-xl font-semibold text-gray-900 my-5">
            {t("app.title")}
          </h1>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Username Field */}
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              {t("auth.username")}
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t("auth.usernamePlaceholder")}
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white text-gray-900 placeholder-gray-500"
            />
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              {t("auth.password")}
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder=""
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white text-gray-900 placeholder-gray-500"
            />
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center">
            <input
              id="remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 cursor-pointer accent-primary"
            />
            <label
              htmlFor="remember"
              className="ml-2 block text-sm text-gray-700 cursor-pointer"
            >
              {t("auth.rememberMe")}
            </label>
          </div>

          {/* Login Button */}
          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold"
            variant="default"
          >
            {t("auth.login")}
          </Button>
        </form>
      </div>
    </div>
  );
}

Login.getLayout = (page: ReactElement) => page;

export default Login;

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}
