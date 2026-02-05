import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { FormBuilder } from "@/components/forms";
import type { FormConfig } from "@/components/forms/types";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { GetServerSidePropsContext } from "next";
import axios from "axios";
import toast from "react-hot-toast";

function ResetPassword() {
  const router = useRouter();
  const { token } = router.query;
  const { t: tCommon } = useTranslation("common");
  const formRef = useRef<any>(null);
  const [isVerifying, setIsVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const formConfig: FormConfig = {
    groups: [
      {
        fields: [
          {
            name: "email",
            type: "text",
            label: tCommon("email"),
            isRequired: true,
            isDisabled: true,
          },
          {
            name: "password",
            type: "password",
            label: tCommon("newPassword"),
            isRequired: true,
            placeholder: tCommon("enterNewPassword"),
          },
          {
            name: "passwordConfirmation",
            type: "password",
            label: tCommon("confirmPassword"),
            isRequired: true,
            placeholder: tCommon("confirmNewPassword"),
          },
        ],
      },
    ],
    submitButtonText: tCommon("resetPassword"),
    hasResetButton: false,
    onSubmit: async (data) => {
      try {
        setIsSubmitting(true);

        if (data.password !== data.passwordConfirmation) {
          toast.error(
            tCommon("passwordsDoNotMatch") || "Passwords do not match",
          );
          return;
        }

        if (data.password.length < 7) {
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
            password: data.password,
            passwordConfirmation: data.passwordConfirmation,
          },
        );

        toast.success(response.data.message);

        // Redirect to login page after successful reset
        setTimeout(() => {
          router.push("/auth/login");
        }, 2000);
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
    },
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full">
          <p className="text-center text-gray-600">
            {tCommon("verifyingToken") || "Verifying token..."}
          </p>
        </div>
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white p-8 rounded-lg shadow">
          <h1 className="text-2xl font-bold text-red-600 mb-4">
            {tCommon("error") || "Error"}
          </h1>
          <p className="text-gray-600 mb-6">
            {tCommon("invalidOrExpiredToken") ||
              "This password reset link is invalid or has expired. Please request a new reset link."}
          </p>
          <button
            onClick={() => router.push("/auth/login")}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition-colors"
          >
            {tCommon("backToLogin") || "Back to Login"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-2">
          {tCommon("resetPassword") || "Reset Password"}
        </h1>
        <p className="text-gray-600 mb-6">
          {tCommon("enterNewPassword") || "Enter your new password below"}
        </p>

        {userEmail && (
          <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-800">
              <strong>{tCommon("email")}:</strong> {userEmail}
            </p>
          </div>
        )}

        <FormBuilder
          ref={formRef}
          {...formConfig}
          onSubmit={async (data) => {
            await formConfig.onSubmit(data);
          }}
        />
      </div>
    </div>
  );
}

export default ResetPassword;

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common"])),
    },
  };
}
