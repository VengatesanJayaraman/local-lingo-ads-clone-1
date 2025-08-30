import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

export function AuthenticatedNavigation() {
  const { signOut } = useAuth();
  const { profile } = useUserProfile();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await signOut();
      toast({
        title: "Signed out",
        description: "You have been signed out successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-background border-b">
      <Link to="/dashboard" className="flex items-center space-x-2">
        <div className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          LocalLingo
        </div>
        <Badge variant="secondary" className="text-xs">
          Beta
        </Badge>
      </Link>
      
      <div className="flex items-center space-x-4">
        <Button variant="ghost" asChild>
          <Link to="/dashboard">Dashboard</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link to="/my-copies">My Ad Copies</Link>
        </Button>
        <Button variant="ghost" asChild>
          <Link to="/profile">Profile</Link>
        </Button>
        
        <div className="flex items-center space-x-2 px-3 py-1 bg-secondary rounded-lg">
          <CreditCard className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">
            {profile?.credits ?? 0} Credits
          </span>
        </div>
        
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </nav>
  );
}