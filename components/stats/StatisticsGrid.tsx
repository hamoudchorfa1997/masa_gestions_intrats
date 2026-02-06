import { StatCard } from "./StatCard";

interface StatItem {
  title: string;
  value: number;
  unit: string;
  iconSrc: string;
  colorClass: string;
}

export const StatisticsGrid = ({ stats }: { stats: StatItem[] }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
};
