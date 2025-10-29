import { Progress } from "@/components/ui/progress";
import { Sparkles } from "lucide-react";

interface XPProgressBarProps {
  currentXP: number;
  level: number;
}

export const XPProgressBar = ({ currentXP, level }: XPProgressBarProps) => {
  const xpForNextLevel = level * 100;
  const xpInCurrentLevel = currentXP % xpForNextLevel;
  const progress = (xpInCurrentLevel / xpForNextLevel) * 100;

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          <span className="text-sm font-medium">Level {level}</span>
        </div>
        <span className="text-xs text-muted-foreground">
          {xpInCurrentLevel} / {xpForNextLevel} XP
        </span>
      </div>
      <Progress value={progress} className="h-3" />
    </div>
  );
};
