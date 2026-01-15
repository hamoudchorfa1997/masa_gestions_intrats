import React from "react";
import { cn } from "@/lib/utils";

/**
 * CardButton
 *
 * Rectangular pill-like button replicating provided SVG:
 * - Conic gradient (green tones)
 * - Medium large rounded corners
 * - Subtle drop shadow
 *
 * Props:
 * - size: sm | md | lg
 * - selected: toggled visual state
 * - disabled
 * - fullWidth: stretch to container width
 *
 * Example:
 * <CardButton onClick={() => ...}>Demande Neuve</CardButton>
 * <CardButton selected>Option Active</CardButton>
 */
export interface CardButtonProps {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  selected?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "submit" | "reset";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

const sizeMap: Record<NonNullable<CardButtonProps["size"]>, string> = {
  sm: "h-9 px-4 text-xs",
  md: "h-10 px-6 text-sm",
  lg: "h-12 px-8 text-base",
};

export function CardButton({
  children,
  className,
  disabled,
  selected = false,
  onClick,
  type = "button",
  size = "md",
  fullWidth,
}: CardButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "relative inline-flex items-center justify-center whitespace-nowrap font-medium transition-all select-none",
        // Shape
        "rounded-2xl",
        // Gradient background approximating provided SVG conic gradient
        // (Tailwind arbitrary value)
        "bg-[conic-gradient(at_50%_50%,#2AB475_0deg,#1CAD6B_120deg,#48cd92_240deg,#2AB475_360deg)]",
        // conic-gradient(at 50% 50%, #2AB475 0deg, #1CAD6B 120deg, #48cd92 240deg, #2AB475 360deg)
        // Text
        "text-white",
        // Shadow similar to SVG (soft, subtle)
        "shadow-[0_2px_4px_rgba(0,0,0,0.25)]",
        // Slight inner highlight overlay using before pseudo-element
        "before:absolute before:inset-0 before:rounded-2xl before:bg-white/5 before:pointer-events-none",
        // Hover / active states
        "hover:brightness-110 active:brightness-95 active:scale-[0.97]",
        // Disabled
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
        // Selected state (add outline / subtle ring)
        selected &&
          "ring-2 ring-white/60 ring-offset-2 ring-offset-emerald-600",
        // Sizing
        sizeMap[size],
        fullWidth && "w-full",
        className
      )}>
      {children}
    </button>
  );
}

export default CardButton;
