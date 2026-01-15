interface FormGroupLayoutProps {
  numberCols?: number;
  responsive?: boolean;
  children: React.ReactNode;
  gap?: number;
}
export function FormGroupLayout({
  numberCols = 1,
  responsive = true,
  children,
  gap = 4,
}: FormGroupLayoutProps) {
  const base = "w-full";
  const gridCols = `grid grid-cols-${numberCols}`;
  const gapClass = `gap-${gap}`;

  return <div className={`${base} ${gridCols} ${gapClass}`}>{children}</div>;
}
