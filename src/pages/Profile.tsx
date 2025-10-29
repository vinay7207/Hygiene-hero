import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dashboard } from "@/components/Dashboard";
import { AvatarUpload } from "@/components/AvatarUpload";
import { supabase } from "@/integrations/supabase/client";
import { Flame, Star, Trophy } from "lucide-react";
import { motion } from "framer-motion";

interface Profile {
  id: string;
  username: string;
  total_xp: number;
  level: number;
  current_streak: number;
  bio?: string;
  avatar_url?: string;
}

interface UserBadge {
  badge_id: string;
  earned_at: string;
  badges: {
    name: string;
    icon: string;
    description: string;
  };
}

export const Profile = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userBadges, setUserBadges] = useState<UserBadge[]>([]);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileData) setProfile(profileData);

    const { data: badgesData } = await supabase
      .from("user_badges")
      .select(`
        badge_id,
        earned_at,
        badges (
          name,
          icon,
          description
        )
      `)
      .eq("user_id", user.id);

    if (badgesData) setUserBadges(badgesData as UserBadge[]);
  };

  if (!profile) return null;

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Navigation />

        <Card className="glass-card p-4 md:p-6 lg:p-8 shadow-card animate-fade-in">
          <div className="flex flex-col items-center gap-4 md:gap-6 mb-6 md:mb-8">
            <AvatarUpload
              userId={profile.id}
              username={profile.username}
              currentAvatarUrl={profile.avatar_url || undefined}
              onUploadComplete={(url) => setProfile({ ...profile, avatar_url: url })}
            />

            <div className="text-center">
              <h1 className="text-2xl md:text-3xl font-bold mb-2">{profile.username}</h1>
              {profile.bio && (
                <p className="text-muted-foreground text-sm md:text-base">{profile.bio}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 mb-6 md:mb-8">
            <Card className="p-4 md:p-6 text-center bg-gradient-to-br from-primary/10 to-primary/5">
              <Star className="w-6 h-6 md:w-8 md:h-8 mx-auto mb-2 text-primary" />
              <div className="text-2xl md:text-3xl font-bold mb-1">{profile.total_xp}</div>
              <div className="text-xs md:text-sm text-muted-foreground">Total XP</div>
            </Card>

            <Card className="p-4 md:p-6 text-center bg-gradient-to-br from-secondary/10 to-secondary/5">
              <Trophy className="w-6 h-6 md:w-8 md:h-8 mx-auto mb-2 text-secondary" />
              <div className="text-2xl md:text-3xl font-bold mb-1">Level {profile.level}</div>
              <div className="text-xs md:text-sm text-muted-foreground">Current Level</div>
            </Card>

            <Card className="p-4 md:p-6 text-center bg-gradient-to-br from-orange-500/10 to-red-500/10">
              <Flame className="w-6 h-6 md:w-8 md:h-8 mx-auto mb-2 text-orange-500" />
              <div className="text-2xl md:text-3xl font-bold mb-1">{profile.current_streak}</div>
              <div className="text-xs md:text-sm text-muted-foreground">Day Streak</div>
            </Card>
          </div>

          <div className="mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-bold mb-3 md:mb-4">Activity Dashboard</h2>
            <Dashboard />
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-bold mb-3 md:mb-4">Earned Badges</h2>
            {userBadges.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
                {userBadges.map((userBadge, index) => (
                  <motion.div
                    key={userBadge.badge_id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="p-3 md:p-4 text-center hover:shadow-glow transition-smooth hover:scale-105">
                      <motion.div
                        className="text-3xl md:text-4xl mb-2"
                        animate={{ rotate: [0, -10, 10, -10, 0] }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                      >
                        {userBadge.badges.icon}
                      </motion.div>
                      <div className="font-semibold text-sm md:text-base">{userBadge.badges.name}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {userBadge.badges.description}
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-6 md:py-8 text-sm md:text-base">
                Complete tasks to earn badges! 🏆
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
