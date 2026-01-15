import React from "react";
import { cn } from "@/lib/utils";

type GradientButtonProps = {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  size?: "sm" | "md" | "lg" | "xl";
  rounded?: boolean;
};

// Reusable pill button with green gradient and border
// Colors per design:
// Border: #00A95C
// Gradient L→R: #0A7946 (0%) → #0E8B52 (47%) → #02BD68 (87%)
export function GradientButton({
  children,
  className,
  disabled,
  type = "button",
  onClick,
  size = "md",
  rounded = true,
}: GradientButtonProps) {
  const sizeClasses =
    size === "xl"
      ? "px-8 py-4 text-lg border-4"
      : size === "lg"
      ? "px-6 py-3 text-base border-4"
      : size == "md"
      ? "px-5 py-2 text-sm border-4"
      : "px-4 py-1.5 text-xs border-2";

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "relative inline-flex items-center justify-center  border-solid text-white transition-colors",
        "border-[#313852] ",
        "bg-[#224F35]",
        "disabled:opacity-60 disabled:cursor-not-allowed",
        rounded ? "rounded-sm" : "rounded-sm",
        sizeClasses,
        className
      )}>
      {children}
    </button>
  );
}

export default GradientButton;
