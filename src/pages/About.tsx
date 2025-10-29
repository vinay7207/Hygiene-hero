import { Navigation } from "@/components/Navigation";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Heart, Target, Users, Sparkles } from "lucide-react";

export const About = () => {
  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Navigation />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold gradient-text mb-4">About Our Mission</h1>
            <p className="text-xl text-muted-foreground">
              Building a healthier, cleaner world, one habit at a time
            </p>
          </div>

          {/* Our Mission */}
          <Card className="glass-card p-8 shadow-card hover:shadow-glow transition-smooth">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center gap-4 mb-4">
                <Target className="w-12 h-12 text-primary" />
                <h2 className="text-3xl font-bold">Our Mission</h2>
              </div>
              <p className="text-lg leading-relaxed text-muted-foreground">
                We believe that small daily actions create lasting change. Our mission is to make hygiene 
                and health practices engaging, rewarding, and fun through gamification. By turning healthy 
                habits into an interactive experience, we empower individuals to take control of their 
                well-being while contributing to a cleaner, healthier community.
              </p>
            </motion.div>
          </Card>

          {/* Why Hygiene Matters */}
          <Card className="glass-card p-8 shadow-card hover:shadow-glow transition-smooth">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center gap-4 mb-4">
                <Sparkles className="w-12 h-12 text-secondary" />
                <h2 className="text-3xl font-bold">Why Hygiene Matters</h2>
              </div>
              <div className="space-y-4 text-lg text-muted-foreground">
                <p>
                  <strong className="text-foreground">Prevents Disease:</strong> Good hygiene reduces the 
                  spread of infections and illnesses, keeping you and your community healthy.
                </p>
                <p>
                  <strong className="text-foreground">Boosts Confidence:</strong> Clean habits improve your 
                  appearance and self-esteem, making you feel better every day.
                </p>
                <p>
                  <strong className="text-foreground">Creates Healthy Environments:</strong> Clean spaces 
                  promote mental clarity, productivity, and overall well-being.
                </p>
                <p>
                  <strong className="text-foreground">Builds Community:</strong> When we all prioritize 
                  cleanliness, we create safer, more welcoming spaces for everyone.
                </p>
              </div>
            </motion.div>
          </Card>

          {/* Join the Movement */}
          <Card className="glass-card p-8 shadow-card hover:shadow-glow transition-smooth bg-gradient-to-br from-primary/10 to-secondary/10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <div className="flex items-center gap-4 mb-4">
                <Users className="w-12 h-12 text-accent" />
                <h2 className="text-3xl font-bold">Join the Movement</h2>
              </div>
              <p className="text-lg leading-relaxed text-muted-foreground mb-6">
                Be part of a growing community committed to better health and hygiene practices. 
                Every task you complete, every streak you maintain, and every badge you earn 
                contributes to a larger movement toward a cleaner, healthier world.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="text-center p-4 bg-background/50 rounded-lg">
                  <div className="text-4xl mb-2">🎮</div>
                  <p className="font-semibold">Gamified Experience</p>
                  <p className="text-sm text-muted-foreground">Earn XP, badges, and streaks</p>
                </div>
                <div className="text-center p-4 bg-background/50 rounded-lg">
                  <div className="text-4xl mb-2">🤖</div>
                  <p className="font-semibold">AI Guidance</p>
                  <p className="text-sm text-muted-foreground">Get personalized health tips</p>
                </div>
                <div className="text-center p-4 bg-background/50 rounded-lg">
                  <div className="text-4xl mb-2">🏆</div>
                  <p className="font-semibold">Community Challenge</p>
                  <p className="text-sm text-muted-foreground">Compete with others</p>
                </div>
              </div>
            </motion.div>
          </Card>

          {/* Values */}
          <Card className="glass-card p-8 shadow-card">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <div className="flex items-center gap-4 mb-6">
                <Heart className="w-12 h-12 text-red-500" />
                <h2 className="text-3xl font-bold">Our Values</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xl font-semibold mb-2">🌟 Empowerment</h3>
                  <p className="text-muted-foreground">
                    We empower individuals to make positive changes through education and motivation.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">🤝 Community</h3>
                  <p className="text-muted-foreground">
                    Together, we're stronger. We foster a supportive community of health-conscious individuals.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">✨ Innovation</h3>
                  <p className="text-muted-foreground">
                    We use cutting-edge technology and AI to make health habits engaging and accessible.
                  </p>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">💚 Sustainability</h3>
                  <p className="text-muted-foreground">
                    We promote long-term habits that benefit both personal health and the environment.
                  </p>
                </div>
              </div>
            </motion.div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
