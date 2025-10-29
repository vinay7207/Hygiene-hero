import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Home, User, Trophy, LogOut, Heart, Info, Menu, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

export const Navigation = () => {
  const location = useLocation();
  const isMobile = useIsMobile();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out successfully");
  };

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/profile", icon: User, label: "Profile" },
    { path: "/leaderboard", icon: Trophy, label: "Leaderboard" },
    { path: "/health", icon: Heart, label: "Health" },
    { path: "/about", icon: Info, label: "About" }
  ];

  return (
    <nav className="glass-card p-4 mb-6 rounded-2xl shadow-card relative z-30">
      <div className="flex items-center justify-between max-w-7xl mx-auto relative">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🧼</span>
          <span className="font-bold text-xl bg-gradient-to-r from-primary to-purple-600 bg-clip-text">
            HygieneHero
          </span>
        </Link>

        {isMobile ? (
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-5 h-1" /> : <Menu className="w-5 h-1" />}
            </Button>

            {isMenuOpen && (
              <div className="absolute top-0 right-0 flex flex-col mt-10 glass-card shadow-glow rounded-lg w-48 z-10">
                <div className="p-2 space-y-1">
                  {navItems.map((item) => (
                    <Button
                      key={item.path}
                      asChild
                      variant={location.pathname === item.path ? "default" : "ghost"}
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Link to={item.path} className="flex items-center gap-2">
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </Link>
                    </Button>
                  ))}

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full justify-start"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    <span>Logout</span>
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {navItems.map((item) => (
              <Button
                key={item.path}
                asChild
                variant={location.pathname === item.path ? "default" : "ghost"}
                size="sm"
              >
                <Link to={item.path} className="flex items-center gap-2">
                  <item.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              </Button>
            ))}

            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline ml-2">Logout</span>
            </Button>
          </div>
        )}
      </div>
    </nav>
  );
};
