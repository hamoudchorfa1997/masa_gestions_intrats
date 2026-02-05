import React, { useState, useEffect, ReactElement } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { GetServerSidePropsContext } from "next";
import axios from "axios";
import toast from "react-hot-toast";

function PasswordReset() {
  const router = useRouter();
  const { token } = router.query;
  const { t: tCommon } = useTranslation("common");
  const [isVerifying, setIsVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] =
    useState(false);

  const isArabic = router.locale === "ar";

  // Verify token on component mount
  useEffect(() => {
    if (!token) {
      setIsVerifying(false);
      return;
    }

    const verifyToken = async () => {
      try {
        const response = await axios.get(
          `/api/utilisateurs/verify-reset-token?token=${token}`,
        );

        if (response.data.valid) {
          setTokenValid(true);
          setUserEmail(response.data.user.email);
        }
      } catch (error) {
        console.error("Token verification failed:", error);
        toast.error(
          tCommon("invalidOrExpiredToken") || "Invalid or expired reset token",
        );
      } finally {
        setIsVerifying(false);
      }
    };

    verifyToken();
  }, [token, tCommon]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (password !== passwordConfirmation) {
        toast.error(tCommon("passwordsDoNotMatch") || "Passwords do not match");
        return;
      }

      if (password.length < 7) {
        toast.error(
          tCommon("passwordMinLength") ||
            "Password must be at least 7 characters long",
        );
        return;
      }

      const response = await axios.post(
        "/api/utilisateurs/verify-reset-token",
        {
          token,
          password,
          passwordConfirmation,
        },
      );

      toast.success(response.data.message || "Password reset successfully");

      // Redirect to login page after successful reset
      setTimeout(() => {
        router.push("/auth/login");
      }, 1500);
    } catch (error: any) {
      console.error("Password reset failed:", error);
      toast.error(
        error.response?.data?.message ||
          tCommon("passwordResetFailed") ||
          "Failed to reset password",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isVerifying) {
    return (
      <div
        className="min-h-screen relative flex items-center justify-center"
        dir={isArabic ? "rtl" : "ltr"}
        suppressHydrationWarning
      >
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

        <div
          className={`absolute z-10 w-[90%] sm:w-full max-w-lg mx-2 ${isArabic ? "sm:right-[20%]" : "sm:left-[20%]"} bg-white/60 rounded-lg shadow-xl px-2 sm:px-8 py-16`}
          suppressHydrationWarning
        >
          <p className="text-center text-gray-600">
            {tCommon("verifyingToken") || "Verifying token..."}
          </p>
        </div>
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div
        className="min-h-screen relative flex items-center justify-center"
        dir={isArabic ? "rtl" : "ltr"}
        suppressHydrationWarning
      >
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

        <div
          className={`absolute z-10 w-[90%] sm:w-full max-w-lg mx-2 ${isArabic ? "sm:right-[20%]" : "sm:left-[20%]"} bg-white/60 rounded-lg shadow-xl px-2 sm:px-8 py-16`}
          suppressHydrationWarning
        >
          <h1 className="text-2xl font-bold text-red-600 mb-4">
            {tCommon("error") || "Error"}
          </h1>
          <p className="text-gray-600 mb-6">
            {tCommon("invalidOrExpiredToken") ||
              "This password reset link is invalid or has expired. Please request a new reset link."}
          </p>
          <button
            onClick={() => router.push("/auth/login")}
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors"
          >
            {tCommon("backToLogin") || "Back to Login"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen relative flex items-center justify-center"
      dir={isArabic ? "rtl" : "ltr"}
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
        className={`absolute z-10 w-[90%] sm:w-full max-w-lg min-h-[80vh] mx-2 ${isArabic ? "sm:right-[20%]" : "sm:left-[20%]"} bg-white/60 rounded-lg shadow-xl px-2 sm:px-8 py-16`}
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
          <h1
            className="text-center text-xl font-semibold text-gray-900 my-5"
            suppressHydrationWarning
          >
            {tCommon("resetPassword") || "Reset Password"}
          </h1>
        </div>

        {/* Reset Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Display */}
          {userEmail && (
            <div>
              <label
                className="block text-sm font-medium text-gray-700 mb-2"
                suppressHydrationWarning
              >
                {tCommon("email")}
              </label>
              <input
                type="text"
                value={userEmail}
                disabled
                className="w-full px-4 py-3 border border-gray-300 rounded-md bg-gray-100 text-gray-600"
              />
            </div>
          )}

          {/* Password Field */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-2"
              suppressHydrationWarning
            >
              {tCommon("newPassword")}
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={tCommon("enterNewPassword")}
                className={`w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white text-gray-900 placeholder-gray-500 ${isArabic ? "pl-10" : "pr-10"}`}
                required
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-900 focus:outline-none ${isArabic ? "left-3" : "right-3"}`}
                disabled={isSubmitting}
              >
                {showPassword ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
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
                    viewBox="0 0 24 24"
                  >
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

          {/* Password Confirmation Field */}
          <div>
            <label
              htmlFor="passwordConfirmation"
              className="block text-sm font-medium text-gray-700 mb-2"
              suppressHydrationWarning
            >
              {tCommon("confirmPassword")}
            </label>
            <div className="relative">
              <input
                id="passwordConfirmation"
                type={showPasswordConfirmation ? "text" : "password"}
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                placeholder={tCommon("confirmNewPassword")}
                className={`w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white text-gray-900 placeholder-gray-500 ${isArabic ? "pl-10" : "pr-10"}`}
                required
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() =>
                  setShowPasswordConfirmation(!showPasswordConfirmation)
                }
                className={`absolute top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-900 focus:outline-none ${isArabic ? "left-3" : "right-3"}`}
                disabled={isSubmitting}
              >
                {showPasswordConfirmation ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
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
                    viewBox="0 0 24 24"
                  >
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

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full h-12 text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors disabled:opacity-50"
            disabled={isSubmitting}
            suppressHydrationWarning
          >
            {isSubmitting
              ? tCommon("resettingPassword") || "Resetting..."
              : tCommon("resetPassword") || "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

PasswordReset.getLayout = (page: ReactElement) => page;

export default PasswordReset;

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}
