import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Droplets, Moon, Footprints } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface HealthLog {
  water_glasses: number;
  sleep_hours: number;
  steps: number;
  user_id?: string;
  log_date?: string;
}

interface RealtimePayload {
  new: HealthLog;
  old: HealthLog;
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
}

export const Health = () => {
  const [todayLog, setTodayLog] = useState<HealthLog>({
    water_glasses: 0,
    sleep_hours: 0,
    steps: 0,
  });

  useEffect(() => {
    const setupSubscription = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          toast.error("Please log in to track your health");
          return;
        }

        // Load initial data
        await loadTodayLog();

        const today = new Date().toISOString().split('T')[0];
        
        const healthLogsSubscription = supabase
          .channel('health_logs_changes')
          .on('postgres_changes' as 'system',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'health_logs',
              filter: `user_id=eq.${user.id},log_date=eq.${today}`,
            },
            (payload: RealtimePayload) => {
              if (payload.new) {
                setTodayLog({
                  water_glasses: payload.new.water_glasses || 0,
                  sleep_hours: payload.new.sleep_hours || 0,
                  steps: payload.new.steps || 0,
                });
              }
            }
          )
          .subscribe();

        // Store subscription for cleanup
        return () => {
          healthLogsSubscription.unsubscribe();
        };
      } catch (error) {
        console.error('Error setting up health tracking:', error);
        toast.error("Failed to set up health tracking");
      }
    };

    const cleanup = setupSubscription();
    return () => {
      cleanup.then(cleanupFn => cleanupFn?.());
    };
  }, []);

  const loadTodayLog = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from("health_logs")
      .select("*")
      .eq("user_id", user.id)
      .eq("log_date", today)
      .single();

    if (error) {
      // If no record exists for today, create one with default values
      const defaultLog = {
        user_id: user.id,
        log_date: today,
        water_glasses: 0,
        sleep_hours: 0,
        steps: 0,
      };

      await supabase
        .from("health_logs")
        .upsert(defaultLog);

      setTodayLog(defaultLog);
    } else if (data) {
      setTodayLog({
        water_glasses: data.water_glasses || 0,
        sleep_hours: data.sleep_hours || 0,
        steps: data.steps || 0,
      });
    }
  };

  const updateLog = async (field: keyof HealthLog, value: number) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const today = new Date().toISOString().split('T')[0];
    const newLog = { ...todayLog, [field]: value };

    const { error } = await supabase
      .from("health_logs")
      .upsert({
        user_id: user.id,
        log_date: today,
        ...newLog,
      }, {
        onConflict: 'user_id,log_date'
      });

    if (error) {
      toast.error("Failed to update log");
      return;
    }

    setTodayLog(newLog);

    // Award XP for consistent logging (all three tracked)
    if (newLog.water_glasses > 0 && newLog.sleep_hours > 0 && newLog.steps > 0) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("total_xp")
        .eq("id", user.id)
        .single();

      if (profile) {
        await supabase
          .from("profiles")
          .update({ total_xp: profile.total_xp + 5 })
          .eq("id", user.id);

        toast.success("+5 XP for daily health tracking! 💪");
      }
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Navigation />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4 md:space-y-6"
        >
          <h1 className="text-3xl md:text-4xl font-bold gradient-text mb-6 md:mb-8">Health Tracking</h1>

          {/* Water Intake */}
          <Card className="glass-card p-4 md:p-6 shadow-card">
            <div className="flex items-center gap-3 mb-3 md:mb-4">
              <Droplets className="w-6 h-6 md:w-8 md:h-8 text-primary" />
              <div>
                <h2 className="text-xl md:text-2xl font-bold">Water Intake</h2>
                <p className="text-xs md:text-sm text-muted-foreground">Goal: 8 glasses per day</p>
              </div>
            </div>

            <div className="flex gap-1 md:gap-2 mb-3 md:mb-4 flex-wrap justify-center">
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant={i < todayLog.water_glasses ? "default" : "outline"}
                    size="lg"
                    onClick={() => updateLog("water_glasses", i + 1)}
                    className="text-lg md:text-2xl w-10 h-10 md:w-14 md:h-14"
                  >
                    💧
                  </Button>
                </motion.div>
              ))}
            </div>
            <p className="text-center text-base md:text-lg font-semibold">
              {todayLog.water_glasses} / 8 glasses
            </p>
          </Card>

          {/* Sleep Hours */}
          <Card className="glass-card p-4 md:p-6 shadow-card">
            <div className="flex items-center gap-3 mb-3 md:mb-4">
              <Moon className="w-6 h-6 md:w-8 md:h-8 text-secondary" />
              <div>
                <h2 className="text-xl md:text-2xl font-bold">Sleep Hours</h2>
                <p className="text-xs md:text-sm text-muted-foreground">Recommended: 7-9 hours</p>
              </div>
            </div>

            <div className="flex items-center gap-3 md:gap-4">
              <input
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={todayLog.sleep_hours || ""}
                onChange={(e) => {
                  const value = e.target.value === "" ? 0 : parseFloat(e.target.value);
                  if (!isNaN(value) && value <= 24) {
                    updateLog("sleep_hours", value);
                  }
                }}
                className="w-full p-2 md:p-3 rounded-lg border bg-background text-sm md:text-base"
              />
              <span className="text-base md:text-lg font-semibold whitespace-nowrap">hours</span>
            </div>

            <div className="mt-3 md:mt-4 text-center text-2xl md:text-3xl">
              {todayLog.sleep_hours < 6 && "😴"}
              {todayLog.sleep_hours >= 6 && todayLog.sleep_hours < 7 && "🙂"}
              {todayLog.sleep_hours >= 7 && todayLog.sleep_hours <= 9 && "😊"}
              {todayLog.sleep_hours > 9 && "🛌"}
            </div>
          </Card>

          {/* Steps */}
          <Card className="glass-card p-4 md:p-6 shadow-card">
            <div className="flex items-center gap-3 mb-3 md:mb-4">
              <Footprints className="w-6 h-6 md:w-8 md:h-8 text-accent" />
              <div>
                <h2 className="text-xl md:text-2xl font-bold">Steps</h2>
                <p className="text-xs md:text-sm text-muted-foreground">Goal: 10,000 steps per day</p>
              </div>
            </div>

            <div className="flex items-center gap-3 md:gap-4">
              <input
                type="number"
                min="0"
                max="99999"
                value={todayLog.steps || ""}
                onChange={(e) => {
                  const value = e.target.value === "" ? 0 : parseInt(e.target.value);
                  if (!isNaN(value) && value <= 99999) {
                    updateLog("steps", value);
                  }
                }}
                className="w-full p-2 md:p-3 rounded-lg border bg-background text-sm md:text-base"
              />
              <span className="text-base md:text-lg font-semibold whitespace-nowrap">steps</span>
            </div>
            <p className="text-center mt-2 text-base md:text-lg font-semibold">
              {todayLog.steps.toLocaleString()} steps
            </p>

            <div className="mt-3 md:mt-4">
              <div className="w-full bg-secondary/20 rounded-full h-3 md:h-4 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((todayLog.steps / 10000) * 100, 100)}%` }}
                  className="h-full gradient-primary"
                />
              </div>
              <p className="text-center mt-2 text-muted-foreground text-sm md:text-base">
                {((todayLog.steps / 10000) * 100).toFixed(0)}% of daily goal
              </p>
              {todayLog.steps >= 10000 && (
                <div className="mt-3 md:mt-4 text-center">
                  <p className="text-base md:text-lg font-semibold text-primary">
                    🎯 Amazing job! You've hit your daily goal!
                  </p>
                  <p className="text-xs md:text-sm text-muted-foreground mt-1">
                    Keep up the fantastic work - your body will thank you! 🌟
                  </p>
                </div>
              )}
            </div>
          </Card>

          {todayLog.water_glasses > 0 && todayLog.sleep_hours > 0 && todayLog.steps > 0 && (
            <Card className="glass-card p-4 md:p-6 bg-gradient-to-br from-primary/10 to-secondary/10 shadow-glow">
              <p className="text-center text-base md:text-lg font-semibold">
                🎉 Great job tracking all your health metrics today! Keep it up!
              </p>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  );
};
