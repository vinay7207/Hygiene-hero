import { Flame } from "lucide-react";

interface StreakBadgeProps {
  streak: number;
}

export const StreakBadge = ({ streak }: StreakBadgeProps) => {
  return (
    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-glow animate-pulse-glow">
      <Flame className="w-5 h-5" />
      <span className="font-bold text-lg">{streak} day streak</span>
    </div>
  );
};
