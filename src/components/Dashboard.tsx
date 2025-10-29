import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

interface TaskStats {
  taskCounts: Record<string, number>;
  waterStreak: number;
  weeklyStats: {
    date: string;
    tasks: number;
    water_glasses: number;
  }[];
}

type CompletedTask = {
  task_id: string;
  completed_at: string | null;
  tasks: {
    name: string;
  } | null;
};

export const Dashboard = () => {
  const [stats, setStats] = useState<TaskStats>({
    taskCounts: {},
    waterStreak: 0,
    weeklyStats: []
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Get the date range for the past week
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    // Get completed tasks for the past week
    const { data: completedTasks, error: completedTasksError } = await supabase
      .from("completed_tasks")
      .select(`
        task_id,
        completed_at,
        tasks:task_id (
          name
        )
      `)
      .gte("completed_at", startDate.toISOString())
      .lte("completed_at", endDate.toISOString())
      .eq("user_id", user.id);

    // Get water intake logs for the past week
    const { data: healthLogs } = await supabase
      .from("health_logs")
      .select("log_date, water_glasses")
      .gte("log_date", startDate.toISOString().split('T')[0])
      .lte("log_date", endDate.toISOString().split('T')[0])
      .eq("user_id", user.id)
      .order("log_date", { ascending: true });

    // Only proceed if there is no error and completedTasks is an array
    if (completedTasksError || !Array.isArray(completedTasks)) {
      return;
    }

    // Calculate task counts
    const taskCounts: Record<string, number> = {};
    (completedTasks as CompletedTask[]).forEach(task => {
      const taskName = task.tasks?.name || 'Unknown';
      taskCounts[taskName] = (taskCounts[taskName] || 0) + 1;
    });

      // Calculate water streak
      let waterStreak = 0;
      if (healthLogs) {
        for (let i = healthLogs.length - 1; i >= 0; i--) {
          if (healthLogs[i].water_glasses >= 8) {
            waterStreak++;
          } else {
            break;
          }
        }
      }

      // Prepare weekly stats
      const weeklyStats = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        
        const dayTasks = (completedTasks as CompletedTask[]).filter(task => 
          task.completed_at && task.completed_at.startsWith(dateStr)
        ).length;

        const waterLog = healthLogs?.find(log => log.log_date === dateStr);
        
        weeklyStats.push({
          date: dateStr,
          tasks: dayTasks,
          water_glasses: waterLog?.water_glasses || 0
        });
      }

      setStats({
        taskCounts,
        waterStreak,
        weeklyStats
      });
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6 glass-card">
          <h3 className="text-xl font-semibold mb-4">This Week's Activity</h3>
          {Object.entries(stats.taskCounts).map(([task, count]) => (
            <div key={task} className="mb-2">
              <p className="text-lg">
                You completed <span className="font-bold text-primary">{task}</span>{" "}
                <span className="font-bold">{count} times</span> this week.
              </p>
            </div>
          ))}
        </Card>

        <Card className="p-6 glass-card">
          <h3 className="text-xl font-semibold mb-4">Water Streak</h3>
          <div className="flex items-center gap-1 mb-2">
            {[...Array(stats.waterStreak)].map((_, i) => (
              <span key={i} className="text-3xl">💧</span>
            ))}
          </div>
          <p className="text-lg">
            <span className="font-bold">{stats.waterStreak} days</span> in a row of meeting your water goal!
          </p>
        </Card>
      </div>

      {/* Activity Graph */}
      <Card className="p-6 bg-white/90 shadow-xl">
        <h3 className="text-xl font-semibold mb-4">Weekly Activity</h3>
        <div className="h-[450px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={stats.weeklyStats}
              margin={{ top: 20, right: 50, left: 50, bottom: 20 }}
              style={{ background: 'white' }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(date) => new Date(date).toLocaleDateString(undefined, { weekday: 'short' })}
                stroke="#333333"
                tick={{ fill: '#333333', fontSize: 14 }}
                tickLine={{ stroke: '#333333' }}
              />
              <YAxis 
                yAxisId="left" 
                stroke="#2563eb"
                tick={{ fill: '#2563eb', fontSize: 14 }}
                tickLine={{ stroke: '#2563eb' }}
                label={{ 
                  value: 'Tasks Completed', 
                  angle: -90, 
                  position: 'insideLeft', 
                  offset: -35,
                  style: { fill: '#2563eb', fontSize: 16, fontWeight: 'bold' }
                }}
              />
              <YAxis 
                yAxisId="right" 
                orientation="right" 
                stroke="#0ea5e9"
                tick={{ fill: '#0ea5e9', fontSize: 14 }}
                tickLine={{ stroke: '#0ea5e9' }}
                label={{ 
                  value: 'Water Glasses', 
                  angle: 90, 
                  position: 'insideRight', 
                  offset: -30,
                  style: { fill: '#0ea5e9', fontSize: 16, fontWeight: 'bold' }
                }}
              />
              <Tooltip 
                labelFormatter={(date) => new Date(date).toLocaleDateString()}
                formatter={(value, name) => [value, name === "tasks" ? "Tasks Completed" : "Water Glasses"]}
                contentStyle={{ 
                  backgroundColor: 'white',
                  borderRadius: '8px',
                  border: '2px solid #eaeaea',
                  padding: '12px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Bar
                yAxisId="left"
                dataKey="tasks"
                fill="#2563eb"
                name="Tasks"
              />
              <Bar
                yAxisId="right"
                dataKey="water_glasses"
                fill="#0ea5e9"
                name="Water"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};