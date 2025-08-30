import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, LogOut } from "lucide-react";

export function AuthenticatedNavigation() {
  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-background border-b">
      <div className="flex items-center space-x-2">
        <div className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          LocalLingo
        </div>
        <Badge variant="secondary" className="text-xs">
          Beta
        </Badge>
      </div>
      
      <div className="flex items-center space-x-4">
        <Button variant="ghost">Dashboard</Button>
        <Button variant="ghost">My Ad Copies</Button>
        <Button variant="ghost">Profile</Button>
        
        <div className="flex items-center space-x-2 px-3 py-1 bg-secondary rounded-lg">
          <CreditCard className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium">20 Credits</span>
        </div>
        
        <Button variant="outline" size="sm">
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </nav>
  );
}