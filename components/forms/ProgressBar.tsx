import { useRouter } from "next/router";
import React from "react";

interface Step {
  label: string;
}

interface ProgressBarProps {
  steps: Step[];
  activeStep: number; // 0-based index
}

const ProgressBar: React.FC<ProgressBarProps> = ({ steps, activeStep }) => {
  const progressWidth = ((activeStep + 1) / steps.length) * 100 + "%";
  const router = useRouter();
  const isArabic = router.locale === "ar";
  return (
    <div className="rounded-lg p-4 w-full overflow-x-auto">
      {/* Progress Bar */}
      <div className="mb-4">
        <div
          className={`relative max-w-full sm:max-w-lg mx-auto ${
            isArabic ? "rtl" : "ltr"
          }`}
          dir={isArabic ? "rtl" : "ltr"}
        >
          {/* Progress Line Background */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gray-200 rounded-full"></div>

          {/* Active Progress Line */}
          <div
            className={`absolute top-0 ${
              isArabic ? "right-0" : "left-0"
            } h-2 bg-green-500 rounded-full transition-all duration-300`}
            style={{ width: progressWidth }}
          ></div>

          {/* Steps Container */}
          <div
            className={`grid grid-cols-1 sm:grid-cols-${
              steps.length || 1
            } items-start pt-6 min-w-[340px] sm:min-w-0 gap-2`}
          >
            {steps.map((step, index) => {
              const isActive = index <= activeStep;
              return (
                <div
                  key={index}
                  className="flex gap-1 items-center min-w-[100px]"
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center  ${
                      isActive ? "bg-green-500" : "bg-gray-400"
                    }`}
                  >
                    <svg
                      className="w-6 h-6 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h1
                    className={`text-xs font-medium flex-1 ${
                      isActive ? "text-gray-900" : "text-gray-500"
                    }`}
                  >
                    {step.label}
                  </h1>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;
