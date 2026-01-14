import { GroupLayout } from "../forms/types";

interface FormGroupLayoutProps {
  layout?: GroupLayout;
  responsive?: boolean;
  gap?: number;
  children: React.ReactNode;
}
export function FormGroupLayout({
  layout = "vertical",
  responsive = true,
  gap = 6,
  children,
}: FormGroupLayoutProps) {
  const base = "w-full";
  const gapClass = `gap-${gap}`;

  const layouts: Record<GroupLayout, string> = {
    vertical: "flex flex-col",
    horizontal: "flex flex-row",
    "top-bottom": "flex flex-col",
    "left-right": responsive ? "flex flex-col md:flex-row" : "flex flex-row",
  };

  return (
    <div className={`${base} ${layouts[layout]} ${gapClass}`}>{children}</div>
  );
}
