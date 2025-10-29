import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { Trophy, Medal, Award } from "lucide-react";

interface LeaderboardEntry {
  id: string;
  username: string;
  total_xp: number;
  level: number;
}

export const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    loadLeaderboard();

    // Subscribe to real-time updates
    const channel = supabase
      .channel("leaderboard-changes")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles"
        },
        () => {
          loadLeaderboard();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadLeaderboard = async () => {
    const { data } = await supabase
      .from("profiles")
      .select("id, username, total_xp, level")
      .order("total_xp", { ascending: false })
      .limit(10);

    if (data) setLeaderboard(data);
  };

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy className="w-8 h-8 text-yellow-500" />;
      case 1:
        return <Medal className="w-8 h-8 text-gray-400" />;
      case 2:
        return <Award className="w-8 h-8 text-amber-700" />;
      default:
        return <span className="text-2xl font-bold text-muted-foreground">#{index + 1}</span>;
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Navigation />

        <Card className="glass-card p-4 md:p-6 lg:p-8 shadow-card animate-fade-in">
          <div className="text-center mb-6 md:mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              <span className=" text-primary">
                Leaderboard
              </span>
            </h1>
            <p className="text-muted-foreground text-sm md:text-base">Top 10 Hygiene Heroes</p>
          </div>

          <div className="space-y-2 md:space-y-3">
            {leaderboard.map((entry, index) => (
              <Card
                key={entry.id}
                className={`p-3 md:p-4 hover:shadow-glow transition-smooth ${
                  index < 3 ? "border-2" : ""
                } ${
                  index === 0
                    ? "border-yellow-500 bg-yellow-500/5"
                    : index === 1
                    ? "border-gray-400 bg-gray-400/5"
                    : index === 2
                    ? "border-amber-700 bg-amber-700/5"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3 md:gap-4">
                  <div className="flex items-center justify-center w-10 md:w-12">
                    {getRankIcon(index)}
                  </div>

                  <Avatar className="w-10 h-10 md:w-12 md:h-12">
                    <AvatarFallback className="gradient-primary text-white text-sm md:text-base">
                      {entry.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1">
                    <div className="font-semibold text-base md:text-lg">{entry.username}</div>
                    <div className="text-xs md:text-sm text-muted-foreground">
                      Level {entry.level}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-primary font-bold text-base md:text-lg">
                      {entry.total_xp}
                    </div>
                    <div className="text-xs text-muted-foreground">XP</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
