import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { TaskButton } from "@/components/TaskButton";
import { XPProgressBar } from "@/components/XPProgressBar";
import { StreakBadge } from "@/components/StreakBadge";
import { Chatbot } from "@/components/Chatbot";
import { MotivationalCarousel } from "@/components/MotivationalCarousel";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Task {
  id: string;
  name: string;
  icon: string;
  xp_reward: number;
}

interface Profile {
  total_xp: number;
  level: number;
  current_streak: number;
  username: string;
}

export const Home = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userId, setUserId] = useState<string>("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    
    setUserId(user.id);

    const { data: tasksData } = await supabase.from("tasks").select("*");
    if (tasksData) setTasks(tasksData);

    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    
    if (profileData) setProfile(profileData);
  };

  const completeTask = async (taskId: string, xpReward: number, photoUrl?: string, score?: number) => {
    try {
      // Insert completed task
      const { error: insertError } = await supabase
        .from("completed_tasks")
        .insert({
          user_id: userId,
          task_id: taskId,
          xp_earned: xpReward,
          photo_url: photoUrl,
          verification_score: score,
        });

      if (insertError) throw insertError;

      // Update profile
      const newXP = (profile?.total_xp || 0) + xpReward;
      const newLevel = Math.floor(newXP / 100) + 1;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          total_xp: newXP,
          level: newLevel,
          last_active_date: new Date().toISOString().split('T')[0]
        })
        .eq("id", userId);

      if (updateError) throw updateError;

      setProfile(prev => prev ? {
        ...prev,
        total_xp: newXP,
        level: newLevel
      } : null);
    } catch (error) {
      console.error("Error completing task:", error);
      throw error;
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <Navigation />

        <div className="glass-card p-4 md:p-6 lg:p-8 rounded-2xl shadow-card mb-6 md:mb-8 animate-fade-in ">
          <MotivationalCarousel />

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-6 mb-4 md:mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-2">
                Welcome back, <span className="text-primary">{profile?.username || "Hero"}</span>! 👋
              </h1>
              <p className="text-muted-foreground text-base md:text-lg">
                Complete hygiene tasks daily to earn XP and maintain your streak! 🎯
              </p>
            </div>
            {profile && <StreakBadge streak={profile.current_streak} />}
          </div>

          {profile && (
            <XPProgressBar currentXP={profile.total_xp} level={profile.level} />
          )}
        </div>

        <div className="glass-card p-4 md:p-6 lg:p-8 rounded-2xl shadow-card animate-fade-in">
          <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">Daily Hygiene Tasks</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 md:gap-4">
            {tasks.map((task) => (
              <TaskButton
                key={task.id}
                icon={task.icon}
                label={task.name}
                points={task.xp_reward}
                onComplete={(photoUrl, score) => completeTask(task.id, task.xp_reward, photoUrl, score)}
              />
            ))}
          </div>
        </div>

        <Chatbot />
      </div>
    </div>
  );
};
