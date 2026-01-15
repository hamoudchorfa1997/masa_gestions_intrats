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
  const base = "w-full max-w-5xl mx-auto";
  const gridCols = `grid grid-cols-1 md:grid-cols-${numberCols}`;
  const gapClass = `gap-${gap}`;

  return <div className={`${base} ${gridCols} ${gapClass} `}>{children}</div>;
}
