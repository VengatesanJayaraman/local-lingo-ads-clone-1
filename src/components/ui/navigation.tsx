import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Navigation() {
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
        <Button variant="ghost">Pricing</Button>
        <Button variant="outline">Sign In</Button>
        <Button variant="default" className="bg-gradient-primary shadow-soft">
          Get Started
        </Button>
      </div>
    </nav>
  );
}