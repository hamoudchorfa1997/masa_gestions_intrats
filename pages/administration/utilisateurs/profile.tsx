import { withAppLayout } from "@/components/layout/withAppLayout";
import { GetServerSidePropsContext } from "next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useRouter } from "next/router";
import React, { useEffect, useState, useRef } from "react";
import { useTranslation } from "next-i18next";
import { IUser } from "@/models";
import { useSession } from "next-auth/react";
import { FormBuilder } from "@/components/forms";
import type { FormConfig } from "@/components/forms/types";
import { useUpdateUtilisateur } from "@/lib/api/hooks/useUtilisateurs";
import { useRoles } from "@/lib/api/hooks/useRoles";
import { useInstitutions } from "@/lib/api/hooks/useInstitutions";

function Profile() {
  const router = useRouter();
  const { t: tCommon } = useTranslation("common");
  const { data: session } = useSession();
  const [utilisateur, setUtilisateur] = useState<IUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isPasswordMode, setIsPasswordMode] = useState(false);
  const formRef = useRef<any>(null);
  const passwordFormRef = useRef<any>(null);
  const updateMutation = useUpdateUtilisateur();
  const { data: roles } = useRoles();
  const { data: institutions } = useInstitutions();

  const isActives = [
    { _id: "true", name: tCommon("active") },
    { _id: "false", name: tCommon("inactive") },
  ];

  const passwordFormConfig: FormConfig = {
    groups: [
      {
        fields: [
          {
            name: "currentPassword",
            type: "password",
            label: tCommon("currentPassword"),
            isRequired: true,
          },
          {
            name: "newPassword",
            type: "password",
            label: tCommon("newPassword"),
            isRequired: true,
            validation: {
              minLength: 6,
            },
          },
          {
            name: "confirmPassword",
            type: "password",
            label: tCommon("confirmPassword"),
            isRequired: true,
          },
        ],
      },
    ],
    submitButtonText: tCommon("save"),
    hasResetButton: true,
    resetButtonText: tCommon("cancel"),
    onSubmit: async (data) => {
      try {
        if (data.newPassword !== data.confirmPassword) {
          setError(tCommon("passwordMismatch") || "Passwords do not match");
          return;
        }

        const response = await fetch("/api/users/profile/password", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            currentPassword: data.currentPassword,
            newPassword: data.newPassword,
          }),
        });

        const responseData = await response.json();

        if (!response.ok) {
          console.error("API Error Response:", {
            status: response.status,
            statusText: response.statusText,
            data: responseData,
          });
          throw new Error(responseData?.message || "Failed to update password");
        }

        setIsPasswordMode(false);
        setError(null);
        if (passwordFormRef.current) {
          passwordFormRef.current.resetForm();
        }
      } catch (error) {
        console.error("Failed to update password:", error);
        setError(error instanceof Error ? error.message : "An error occurred");
      }
    },
  };

  useEffect(() => {
    const fetchProfile = async () => {
      if (!session?.user) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await fetch("/api/users/profile");

        if (!response.ok) {
          throw new Error("Failed to fetch profile");
        }

        const data = await response.json();
        setUtilisateur(data);
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [session]);

  // Update form values when user data is loaded
  useEffect(() => {
    if (utilisateur && formRef.current && isEditMode) {
      formRef.current.reset({
        fullName: utilisateur.fullName,
        userName: utilisateur.userName,
        phoneNumber: utilisateur.phoneNumber,
        email: utilisateur.email,
        isActive: utilisateur.isActive ? "true" : "false",
        role:
          typeof utilisateur.roleId === "object" && utilisateur.roleId !== null
            ? (utilisateur.roleId as any)._id
            : utilisateur.roleId,
        institution:
          typeof utilisateur.institutionId === "object" &&
          utilisateur.institutionId !== null
            ? (utilisateur.institutionId as any)._id
            : utilisateur.institutionId,
      });
    }
  }, [utilisateur, isEditMode]);

  // Helper to extract array from paginated response or direct array
  const getArrayData = <T,>(data: { data: T[] } | T[] | undefined): T[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if ("data" in data && Array.isArray(data.data)) return data.data;
    return [];
  };

  const formConfig: FormConfig = {
    groups: [
      {
        fields: [
          {
            name: "fullName",
            type: "text",
            label: tCommon("fullName"),
            isRequired: true,
          },
          {
            name: "userName",
            type: "text",
            label: tCommon("userName"),
            isRequired: true,
          },
          {
            name: "phoneNumber",
            type: "text",
            label: tCommon("phoneNumber"),
            isRequired: true,
          },
          {
            name: "email",
            type: "text",
            label: tCommon("email"),
            isRequired: true,
          },
          {
            name: "isActive",
            type: "select",
            label: tCommon("isActive"),
            options: (isActives || []).map((isActive: any) => ({
              label: isActive.name,
              value: isActive._id,
            })),
            isRequired: true,
          },
          {
            name: "role",
            type: "select",
            label: tCommon("role"),
            options: getArrayData(roles).map((role: any) => ({
              label: role.name,
              value: role._id,
            })),
            isRequired: true,
          },
          {
            name: "institution",
            type: "select",
            label: tCommon("institution"),
            options: getArrayData(institutions).map((institution: any) => ({
              label: institution.name,
              value: institution._id,
            })),
            isRequired: true,
          },
        ],
      },
    ],
    submitButtonText: tCommon("save"),
    hasResetButton: true,
    resetButtonText: tCommon("cancel"),
    onSubmit: async (data) => {
      try {
        const submitData = {
          fullName: data.fullName,
          userName: data.userName,
          phoneNumber: data.phoneNumber,
          email: data.email,
          isActive: data.isActive === "true",
          roleId: data.role,
          institutionId: data.institution,
        };

        const response = await fetch("/api/users/profile", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(submitData),
        });

        const responseData = await response.json();

        if (!response.ok) {
          console.error("API Error Response:", {
            status: response.status,
            statusText: response.statusText,
            data: responseData,
          });
          throw new Error(responseData?.message || "Failed to update profile");
        }

        setUtilisateur(responseData);
        setIsEditMode(false);
        setError(null);
      } catch (error) {
        console.error("Failed to update profile:", error);
        setError(error instanceof Error ? error.message : "An error occurred");
      }
    },
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center justify-center space-x-2">
              <div className="w-3 h-3 bg-primary/90 rounded-full animate-bounce"></div>
              <div
                className="w-3 h-3 bg-primary/90 rounded-full animate-bounce"
                style={{ animationDelay: "0.1s" }}></div>
              <div
                className="w-3 h-3 bg-primary/90 rounded-full animate-bounce"
                style={{ animationDelay: "0.2s" }}></div>
            </div>
            <p className="text-center text-gray-600 mt-4">
              {tCommon("loading")}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !utilisateur) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                <svg
                  className="w-8 h-8 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <p className="text-gray-800 text-lg">
                {error || tCommon("profileNotFound")}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Get initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-primary/10 to-primary/10 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header Card with Avatar and Edit Button */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-primary/50 via-primary/90 to-primary/90 flex justify-end items-start p-4 gap-2">
            {!isEditMode && !isPasswordMode && (
              <>
                <button
                  onClick={() => setIsPasswordMode(true)}
                  className="bg-white text-primary px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors flex items-center gap-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                  {tCommon("changePassword")}
                </button>
                <button
                  onClick={() => setIsEditMode(true)}
                  className="bg-white text-primary px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors flex items-center gap-2">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                  {tCommon("profile")}
                </button>
              </>
            )}
          </div>
          <div className="px-6 md:px-8 pb-8">
            <div className="flex flex-col md:flex-row items-center md:items-end -mt-16 md:-mt-12 space-y-4 md:space-y-0 md:space-x-6">
              <div className="w-28 h-28 bg-gradient-to-br from-primary/90 to-primary/90 rounded-2xl shadow-lg flex items-center justify-center text-white text-3xl font-bold ring-4 ring-white">
                {getInitials(utilisateur.fullName || "U")}
              </div>
              <div className="text-center md:text-left flex-1 pt-4">
                <h1 className="text-3xl font-bold text-gray-900">
                  {utilisateur.fullName}
                </h1>
                <p className="text-gray-600 text-lg mt-1">
                  @{utilisateur.userName}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl shadow-lg p-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <svg
                  className="w-5 h-5 text-red-600"
                  fill="currentColor"
                  viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-red-800 font-medium">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-600">
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Edit Form */}
        {isEditMode && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {tCommon("editProfile")}
            </h2>
            <FormBuilder ref={formRef} {...formConfig} />
          </div>
        )}

        {/* Password Form */}
        {isPasswordMode && (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {tCommon("changePassword")}
            </h2>
            <FormBuilder ref={passwordFormRef} {...passwordFormConfig} />
          </div>
        )}

        {/* Info Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contact Information */}
          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-primary/90 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">
                {tCommon("contactInformation")}
              </h2>
            </div>
            <div className="space-y-4">
              <div className="group">
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                  {tCommon("email")}
                </label>
                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg group-hover:bg-gray-100 transition-colors">
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                    />
                  </svg>
                  <p className="text-gray-900 font-medium">
                    {utilisateur.email}
                  </p>
                </div>
              </div>
              <div className="group">
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                  {tCommon("phoneNumber")}
                </label>
                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg group-hover:bg-gray-100 transition-colors">
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  <p className="text-gray-900 font-medium">
                    {utilisateur.phoneNumber}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-primary/90 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-black">
                {tCommon("professionalInfo")}
              </h2>
            </div>
            <div className="space-y-4">
              <div className="group">
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                  {tCommon("role")}
                </label>
                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg group-hover:bg-gray-100 transition-colors">
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                  <p className="text-gray-900 font-semibold">
                    {utilisateur.roleId &&
                    typeof utilisateur.roleId === "object"
                      ? (utilisateur.roleId as any).name
                      : utilisateur.roleId}
                  </p>
                </div>
              </div>
              <div className="group">
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                  {tCommon("institution")}
                </label>
                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg group-hover:bg-gray-100 transition-colors">
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                  <p className="text-gray-900 font-semibold">
                    {utilisateur.institutionId &&
                    typeof utilisateur.institutionId === "object"
                      ? (utilisateur.institutionId as any).name
                      : utilisateur.institutionId}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default withAppLayout({
  headerTitle: (t) => t("auth.profile"),
})(Profile);

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(await serverSideTranslations(locale ?? "fr", ["common", "auth"])),
    },
  };
}
